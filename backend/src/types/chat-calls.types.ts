
export type ConversationType = "direct" | "group";

export type MessageType = "text" | "image" | "file";

export type ConversationStatus = "active" | "archived";

export type CallType = "voice" | "video";

export type CallStatus =
  | "scheduled"
  | "ringing"
  | "ongoing"
  | "completed"
  | "missed"
  | "cancelled";

export interface CreateConversationInput {
  type: ConversationType;
  participantIds: number[];
  title?: string;
}

export interface SendMessageInput {
  conversationId: number;
  content: string;
  messageType?: MessageType;
  attachmentId?: number;
}

export interface ScheduleCallInput {
  conversationId: number;
  callType: CallType;
  scheduledAt: Date;
}

export interface UpdateCallStatusInput {
  callId: number;
  status: CallStatus;
}

export interface ScheduleCallbackInput {
  conversationId: number;
  scheduledAt: Date;
  notes?: string;
}
