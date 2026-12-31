
import { ChatCallsRepository } from "../repositories/chat-calls.repository";

import type {
  CreateConversationInput,
  SendMessageInput,
  ScheduleCallInput,
  UpdateCallStatusInput,
  ScheduleCallbackInput,
} from "../types/chat-calls.types";

export class ChatCallsService {
  constructor(
    private readonly chatCallsRepository: ChatCallsRepository
  ) {}

  async createConversation(
    userId: number,
    input: CreateConversationInput
  ) {
    return this.chatCallsRepository.createConversation(
      userId,
      input
    );
  }

  async getUserConversations(userId: number) {
    return this.chatCallsRepository.getUserConversations(userId);
  }

  async getMessages(
    userId: number,
    conversationId: number,
    page = 1,
    limit = 50
  ) {
    return this.chatCallsRepository.getMessages(
      userId,
      conversationId,
      page,
      limit
    );
  }

  async sendMessage(userId: number, input: SendMessageInput) {
    return this.chatCallsRepository.sendMessage(userId, input);
  }

  async scheduleCall(userId: number, input: ScheduleCallInput) {
    return this.chatCallsRepository.scheduleCall(userId, input);
  }

  async getUserCalls(userId: number) {
    return this.chatCallsRepository.getUserCalls(userId);
  }

  async updateCallStatus(
    userId: number,
    input: UpdateCallStatusInput
  ) {
    return this.chatCallsRepository.updateCallStatus(
      userId,
      input
    );
  }

  async scheduleCallback(
    userId: number,
    input: ScheduleCallbackInput
  ) {
    return this.chatCallsRepository.scheduleCallback(
      userId,
      input
    );
  }

  async getUserCallbacks(userId: number) {
    return this.chatCallsRepository.getUserCallbacks(userId);
  }
}
