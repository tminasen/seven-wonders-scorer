import 'reflect-metadata';
import { Test, TestingModule } from '@nestjs/testing';
import { RoomsGateway } from './rooms.gateway';
import { RoomsService } from './rooms.service';
import { GATEWAY_OPTIONS } from '@nestjs/websockets/constants';
import { Server, Socket } from 'socket.io';

describe('RoomsGateway', () => {
  let gateway: RoomsGateway;
  let roomsService: RoomsService;

  beforeEach(async () => {
    process.env.CORS_ORIGIN = '';
    
    const module: TestingModule = await Test.createTestingModule({
      providers: [RoomsGateway, RoomsService],
    }).compile();

    gateway = module.get<RoomsGateway>(RoomsGateway);
    roomsService = module.get<RoomsService>(RoomsService);
  });

  it('should be defined when module is initialized', () => {
    // Given
    // Module and gateway are initialized in beforeEach

    // When
    const instance = gateway;

    // Then
    expect(instance).toBeDefined();
  });

  it('should fallback to localhost:4200 when CORS_ORIGIN environment variable is not set', () => {
    // Given
    // process.env.CORS_ORIGIN is empty from beforeEach
    
    // When
    const options = Reflect.getMetadata(GATEWAY_OPTIONS, RoomsGateway);
    
    // Then
    expect(options?.cors?.origin).toBe('http://localhost:4200');
  });

  describe('handleDisconnect', () => {
    const ROOM = 'room-1';
    const clientA = { id: 'client-a' } as Socket;
    let emit: jest.Mock;
    let to: jest.Mock;

    beforeEach(() => {
      emit = jest.fn();
      to = jest.fn().mockReturnValue({ emit });
      gateway.server = { to } as unknown as Server;
    });

    it('should broadcast latest roomData to the room when one of two users disconnects', () => {
      // Given
      roomsService.joinRoom('client-a', ROOM, 'Alice');
      roomsService.joinRoom('client-b', ROOM, 'Bob');
      to.mockClear();
      emit.mockClear();

      // When
      gateway.handleDisconnect(clientA);

      // Then
      expect(to).toHaveBeenCalledTimes(1);
      expect(to).toHaveBeenCalledWith(ROOM);
      expect(emit).toHaveBeenCalledTimes(1);
      expect(emit).toHaveBeenCalledWith('roomData', roomsService.getRoomData(ROOM));
      const emitted = emit.mock.calls[0][1];
      expect(emitted.users.map((u: { clientId: string }) => u.clientId)).toEqual(['client-b']);
    });

    it('should not broadcast when the last user disconnects and the room is deleted', () => {
      // Given
      roomsService.joinRoom('client-a', ROOM, 'Alice');

      // When
      gateway.handleDisconnect(clientA);

      // Then
      expect(to).not.toHaveBeenCalled();
      expect(emit).not.toHaveBeenCalled();
      expect(roomsService.getRoomData(ROOM)).toBeUndefined();
    });

    it('should not broadcast when a client that has not joined any room disconnects', () => {
      // Given
      roomsService.joinRoom('client-b', ROOM, 'Bob');

      // When
      gateway.handleDisconnect({ id: 'client-x' } as Socket);

      // Then
      expect(to).not.toHaveBeenCalled();
      expect(emit).not.toHaveBeenCalled();
      expect(
        roomsService.getRoomData(ROOM)?.users.map((u) => u.clientId),
      ).toEqual(['client-b']);
    });
  });
});
