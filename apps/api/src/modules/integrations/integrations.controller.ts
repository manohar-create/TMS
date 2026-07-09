import { Body, Controller, Post } from "@nestjs/common";
import { IsArray, IsOptional, IsString } from "class-validator";

class EmailWebhookDto {
  @IsString()
  subject!: string;

  @IsString()
  body!: string;

  @IsString()
  sender!: string;

  @IsOptional()
  @IsArray()
  recipients?: string[];
}

class TeamsWebhookDto {
  @IsString()
  conversationId!: string;

  @IsString()
  message!: string;

  @IsString()
  sender!: string;
}

@Controller("integrations")
export class IntegrationsController {
  @Post("email/webhook")
  ingestEmail(@Body() dto: EmailWebhookDto) {
    const keywords = ["task", "issue", "action item", "follow up", "deadline"];
    const hasAction = keywords.some((keyword) =>
      `${dto.subject} ${dto.body}`.toLowerCase().includes(keyword)
    );

    return {
      source: "OUTLOOK",
      suggestedTaskCreation: hasAction,
      extracted: {
        subject: dto.subject,
        sender: dto.sender,
        recipients: dto.recipients ?? []
      },
      hint:
        "If this email references a new client/module, prompt user to add project module or ignore."
    };
  }

  @Post("teams/webhook")
  ingestTeams(@Body() dto: TeamsWebhookDto) {
    const keywords = ["please do", "can you", "action", "need by", "follow up", "deadline"];
    const hasAction = keywords.some((keyword) => dto.message.toLowerCase().includes(keyword));

    return {
      source: "TEAMS",
      conversationId: dto.conversationId,
      suggestedTaskCreation: hasAction,
      linkBackSupported: true
    };
  }
}
