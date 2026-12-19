import { Injectable } from '@nestjs/common';
import { type UserSummary, UserRepository } from './user.repository.js';

@Injectable()
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  /** Everyone shares one workspace (brief, item 2), so any user can be assigned. */
  findAll(): Promise<UserSummary[]> {
    return this.userRepository.findAllSummaries();
  }
}
