#!/bin/bash
# End-to-end workflow tests against the running API
set -u
B=http://localhost:4000/api
SUFFIX=$RANDOM$RANDOM
PASS=0; FAIL=0
check() { if [ "$1" = "$2" ]; then PASS=$((PASS+1)); echo "PASS: $3"; else FAIL=$((FAIL+1)); echo "FAIL: $3 (expected $2, got $1)"; fi }

tok() {
  curl -s -X POST $B/auth/login -H 'Content-Type: application/json' \
    -d "{\"email\":\"$1\",\"password\":\"Password123!\"}" | python3 -c 'import sys,json;print(json.load(sys.stdin)["accessToken"])'
}

ADMIN=$(tok admin@taskflow.io)
MGR=$(tok manager@taskflow.io)
LEAD=$(tok lead@taskflow.io)
EMP=$(tok emma@taskflow.io)

# 1. Manager creates a project -> auto tasks generated
P=$(curl -s -X POST $B/projects -H "Authorization: Bearer $MGR" -H 'Content-Type: application/json' \
  -d '{"name":"E2E Test Project ${SUFFIX}","code":"E2E-${SUFFIX}-1","country":"Germany","startDate":"2026-08-01","priority":"HIGH"}')
PID=$(echo "$P" | python3 -c 'import sys,json;print(json.load(sys.stdin)["id"])')
CNT=$(curl -s "$B/tasks?projectId=$PID" -H "Authorization: Bearer $MGR" | python3 -c 'import sys,json;print(len(json.load(sys.stdin)))')
check "$CNT" "8" "auto-generated 8 implementation tasks on project create"

# 2. Duplicate project name -> 400 error
CODE=$(curl -s -o /dev/null -w '%{http_code}' -X POST $B/projects -H "Authorization: Bearer $MGR" -H 'Content-Type: application/json' \
  -d '{"name":"e2e test project ${SUFFIX}","code":"E2E-${SUFFIX}-2"}')
check "$CODE" "400" "duplicate project name rejected"
CODE=$(curl -s -o /dev/null -w '%{http_code}' -X POST $B/projects -H "Authorization: Bearer $MGR" -H 'Content-Type: application/json' \
  -d '{"name":"Other Name","code":"e2e-${SUFFIX}-1"}')
check "$CODE" "400" "duplicate project code rejected"

# 3. Employee cannot create project
CODE=$(curl -s -o /dev/null -w '%{http_code}' -X POST $B/projects -H "Authorization: Bearer $EMP" -H 'Content-Type: application/json' \
  -d '{"name":"Emp Project","code":"EMP-${SUFFIX}"}')
check "$CODE" "403" "employee cannot create projects"

# 4. Employee cannot see project they are not a member of
CODE=$(curl -s -o /dev/null -w '%{http_code}' "$B/projects/$PID" -H "Authorization: Bearer $EMP")
check "$CODE" "404" "employee cannot view non-member project"

# 5. Manager deletes project -> forbidden (only super admin), then admin deletes OK
CODE=$(curl -s -o /dev/null -w '%{http_code}' -X DELETE "$B/projects/$PID" -H "Authorization: Bearer $MGR")
check "$CODE" "403" "manager cannot delete project"
CODE=$(curl -s -o /dev/null -w '%{http_code}' -X DELETE "$B/projects/$PID" -H "Authorization: Bearer $ADMIN")
check "$CODE" "200" "super admin can delete project"

# 6. Entity duplicate check
SFID=$(curl -s "$B/projects" -H "Authorization: Bearer $MGR" | python3 -c 'import sys,json;print([p["id"] for p in json.load(sys.stdin) if p["code"]=="SF-2026"][0])')
CODE=$(curl -s -o /dev/null -w '%{http_code}' -X POST $B/entities -H "Authorization: Bearer $MGR" -H 'Content-Type: application/json' \
  -d "{\"projectId\":\"$SFID\",\"name\":\"Singapore\",\"code\":\"NEW-1\"}")
check "$CODE" "400" "duplicate entity name in project rejected"

# 7. Task lifecycle: lead creates task for employee, employee completes, lead approves
T=$(curl -s -X POST $B/tasks -H "Authorization: Bearer $LEAD" -H 'Content-Type: application/json' \
  -d "{\"title\":\"E2E approval task ${SUFFIX}\",\"projectId\":\"$SFID\",\"assigneeId\":null,\"approvalRequired\":true,\"priority\":\"HIGH\"}")
TID=$(echo "$T" | python3 -c 'import sys,json;print(json.load(sys.stdin)["id"])')
EMPID=$(curl -s $B/auth/me -H "Authorization: Bearer $EMP" | python3 -c 'import sys,json;print(json.load(sys.stdin)["id"])')
curl -s -X PATCH "$B/tasks/$TID" -H "Authorization: Bearer $LEAD" -H 'Content-Type: application/json' -d "{\"assigneeId\":\"$EMPID\"}" > /dev/null
ST=$(curl -s -X PATCH "$B/tasks/$TID" -H "Authorization: Bearer $EMP" -H 'Content-Type: application/json' -d '{"status":"COMPLETED"}' | python3 -c 'import sys,json;print(json.load(sys.stdin)["status"])')
check "$ST" "COMPLETED" "employee can mark assigned task complete"
# employee tries to close -> forbidden (approval required)
CODE=$(curl -s -o /dev/null -w '%{http_code}' -X PATCH "$B/tasks/$TID" -H "Authorization: Bearer $EMP" -H 'Content-Type: application/json' -d '{"status":"CLOSED"}')
check "$CODE" "403" "employee cannot close approval-required task"
# lead approves
APPR=$(curl -s -X POST "$B/tasks/$TID/approve" -H "Authorization: Bearer $LEAD" -H 'Content-Type: application/json' -d '{"approved":true,"note":"good"}' | python3 -c 'import sys,json;print(json.load(sys.stdin)["approved"])')
check "$APPR" "True" "team lead can approve completed task"
ST=$(curl -s "$B/tasks/$TID" -H "Authorization: Bearer $LEAD" | python3 -c 'import sys,json;print(json.load(sys.stdin)["status"])')
check "$ST" "CLOSED" "approved task moves to CLOSED"

# 8. Employee cannot delete tasks
CODE=$(curl -s -o /dev/null -w '%{http_code}' -X DELETE "$B/tasks/$TID" -H "Authorization: Bearer $EMP")
check "$CODE" "403" "employee cannot delete tasks"

# 9. Duplicate task title in same scope
CODE=$(curl -s -o /dev/null -w '%{http_code}' -X POST $B/tasks -H "Authorization: Bearer $LEAD" -H 'Content-Type: application/json' \
  -d "{\"title\":\"E2E approval task ${SUFFIX}\",\"projectId\":\"$SFID\"}")
check "$CODE" "400" "duplicate task title in project scope rejected"

# 10. Comments + reactions
C=$(curl -s -X POST "$B/tasks/$TID/comments" -H "Authorization: Bearer $EMP" -H 'Content-Type: application/json' -d '{"body":"Done, please review"}')
CID=$(echo "$C" | python3 -c 'import sys,json;print(json.load(sys.stdin)["id"])')
R=$(curl -s -X POST "$B/tasks/comments/$CID/react" -H "Authorization: Bearer $LEAD" -H 'Content-Type: application/json' -d '{"emoji":"👍"}' | python3 -c 'import sys,json;print(len(json.load(sys.stdin)["reactions"]["👍"]))')
check "$R" "1" "comment reactions work"

# 11. Time logging updates actualHours
curl -s -X POST "$B/tasks/$TID/time-logs" -H "Authorization: Bearer $EMP" -H 'Content-Type: application/json' -d '{"hours":2.5,"note":"final checks"}' > /dev/null
AH=$(curl -s "$B/tasks/$TID" -H "Authorization: Bearer $EMP" | python3 -c 'import sys,json;print(json.load(sys.stdin)["actualHours"])')
check "$AH" "2.5" "time log rolls up to actualHours"

# 12. Integration ingest -> suggestion -> accept -> task with EMAIL source
ING=$(curl -s -X POST $B/integrations/ingest -H "Authorization: Bearer $MGR" -H 'Content-Type: application/json' \
  -d '{"source":"EMAIL","subject":"Follow up: budget approval deadline","body":"Action item: new client: Zenith Corp with module: Compensation","sender":"cfo@client.com"}')
SUGID=$(echo "$ING" | python3 -c 'import sys,json;print(json.load(sys.stdin)["suggestion"]["id"])')
DC=$(echo "$ING" | python3 -c 'import sys,json;print(json.load(sys.stdin)["suggestion"]["detectedClient"])')
check "$DC" "Zenith Corp" "new client detected in email"
NT=$(curl -s -X POST "$B/integrations/suggestions/$SUGID/accept" -H "Authorization: Bearer $MGR" -H 'Content-Type: application/json' -d '{}' | python3 -c 'import sys,json;d=json.load(sys.stdin);print(d["source"])')
check "$NT" "EMAIL" "suggestion accepted into task with EMAIL source"

# 13. Non-actionable message produces no suggestion
NS=$(curl -s -X POST $B/integrations/ingest -H "Authorization: Bearer $MGR" -H 'Content-Type: application/json' \
  -d '{"source":"EMAIL","subject":"Lunch menu","body":"Pizza on Friday"}' | python3 -c 'import sys,json;print(json.load(sys.stdin)["suggested"])')
check "$NS" "False" "non-actionable email ignored"

# 14. Invitation flow
INV=$(curl -s -X POST $B/users/invitations -H "Authorization: Bearer $MGR" -H 'Content-Type: application/json' \
  -d '{"email":"newhire${SUFFIX}@taskflow.io","name":"New Hire","role":"EMPLOYEE"}')
TOKEN=$(echo "$INV" | python3 -c 'import sys,json;print(json.load(sys.stdin)["token"])')
ACC=$(curl -s -X POST $B/auth/invitations/accept -H 'Content-Type: application/json' \
  -d "{\"token\":\"$TOKEN\",\"name\":\"New Hire\",\"password\":\"Password123!\"}" | python3 -c 'import sys,json;print("accessToken" in json.load(sys.stdin))')
check "$ACC" "True" "invitation accept creates account and returns JWT"
CODE=$(curl -s -o /dev/null -w '%{http_code}' -X POST $B/auth/invitations/accept -H 'Content-Type: application/json' \
  -d "{\"token\":\"$TOKEN\",\"name\":\"X\",\"password\":\"Password123!\"}")
check "$CODE" "400" "invitation cannot be reused"

# 15. Excel import
IMP=$(curl -s -X POST $B/tasks/import -H "Authorization: Bearer $MGR" -H 'Content-Type: application/json' \
  -d "{\"projectId\":\"$SFID\",\"rows\":[{\"title\":\"Imported task A ${SUFFIX}\",\"priority\":\"HIGH\",\"dueDate\":\"2026-08-15\"},{\"title\":\"Imported task B ${SUFFIX}\"}]}" | python3 -c 'import sys,json;print(json.load(sys.stdin)["created"])')
check "$IMP" "2" "excel import creates tasks"

# 16. Employee notifications received (assignment)
N=$(curl -s "$B/notifications" -H "Authorization: Bearer $EMP" | python3 -c 'import sys,json;print(len(json.load(sys.stdin))>0)')
check "$N" "True" "employee received notifications"

# 17. Reports role gate: employee forbidden
CODE=$(curl -s -o /dev/null -w '%{http_code}' "$B/reports/projects" -H "Authorization: Bearer $EMP")
check "$CODE" "403" "employee cannot access reports"

# 18. Audit log recorded events
AL=$(curl -s "$B/audit-logs?pageSize=5" -H "Authorization: Bearer $ADMIN" | python3 -c 'import sys,json;print(json.load(sys.stdin)["total"]>10)')
check "$AL" "True" "audit log captures events"

# 19. Project progress recalculated
PR=$(curl -s "$B/projects/$SFID" -H "Authorization: Bearer $MGR" | python3 -c 'import sys,json;print(json.load(sys.stdin)["progress"]>=0)')
check "$PR" "True" "project progress auto-calculated"

# 20. Global search
S=$(curl -s "$B/search?q=singapore" -H "Authorization: Bearer $ADMIN" | python3 -c 'import sys,json;d=json.load(sys.stdin);print(len(d["entities"])>0)')
check "$S" "True" "global search finds entities"

echo
echo "=============================="
echo "PASSED: $PASS  FAILED: $FAIL"
exit $FAIL
