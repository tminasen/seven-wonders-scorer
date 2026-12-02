import { Test, TestingModule } from '@nestjs/testing';
import { RoomsService } from './rooms.service';

describe('RoomsService', () => {
  let service: RoomsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [RoomsService],
    }).compile();

    service = module.get<RoomsService>(RoomsService);
    // Initialize the module to start cleanup intervals
    service.onModuleInit();
  });

  afterEach(() => {
    service.onModuleDestroy();
  });

  it('should be defined when service is initialized', () => {
    // Given
    // Service is initialized in beforeEach

    // When
    const instance = service;

    // Then
    expect(instance).toBeDefined();
  });

  describe('limits', () => {
    it('should throw WsException when room limit is exceeded', () => {
      // Given
      for (let i = 0; i < 100; i++) {
        service.joinRoom(`client-${i}`, `room-${i}`, `user-${i}`);
      }
      
      // When
      const attemptJoinOverLimit = () => {
        service.joinRoom('client-101', 'room-101', 'user-101');
      };

      // Then
      expect(attemptJoinOverLimit).toThrow();
      try {
        attemptJoinOverLimit();
      } catch (e: any) {
        expect(e.getError()).toBe('Room limit reached');
      }
    });

    it('should throw WsException when user limit per room is exceeded', () => {
      // Given
      const roomId = service.joinRoom('client-0', 'my-room', 'user-0');
      for (let i = 1; i < 8; i++) {
        service.addUserToRoom(roomId, `user-${i}`);
      }
      
      // When
      const attemptAddUserOverLimit = () => {
        service.addUserToRoom(roomId, 'user-8');
      };

      // Then
      expect(attemptAddUserOverLimit).toThrow();
      try {
        attemptAddUserOverLimit();
      } catch (e: any) {
        expect(e.getError()).toBe('User limit per room reached');
      }
    });
  });

  describe('cleanup', () => {
    it('should clean up idle rooms and invoke onRoomExpired callback when rooms exceed idle TTL', () => {
      // Given
      jest.useFakeTimers();
      const roomId = service.joinRoom('client-1', 'idle-room', 'user-1');
      const expiredCallback = jest.fn();
      service.onRoomExpired = expiredCallback;

      jest.advanceTimersByTime(13 * 60 * 60 * 1000);
      
      // When
      service['cleanupIdleRooms']();
      
      // Then
      expect(service.getRoomData(roomId)).toBeUndefined();
      expect(expiredCallback).toHaveBeenCalledWith(roomId);
      
      jest.useRealTimers();
    });

    it('should not clean up rooms when room activity is within idle TTL', () => {
      // Given
      jest.useFakeTimers();
      const roomId = service.joinRoom('client-2', 'active-room', 'user-2');
      const expiredCallback = jest.fn();
      service.onRoomExpired = expiredCallback;

      jest.advanceTimersByTime(11 * 60 * 60 * 1000);
      
      // When
      service['cleanupIdleRooms']();
      
      // Then
      expect(service.getRoomData(roomId)).toBeDefined();
      expect(expiredCallback).not.toHaveBeenCalled();
      
      jest.useRealTimers();
    });

    it('should maintain score keys as subset of registered usernames when users are added', () => {
      // Given
      const roomId = service.joinRoom('client-a', 'room-a', 'user-a');
      service.addUserToRoom(roomId, 'user-b');
      
      // When
      const roomData = service.getRoomData(roomId);
      const registeredUsernames = roomData ? roomData.users.map(u => u.username) : [];
      const scoreKeys = roomData ? Object.keys(roomData.scores) : [];
      
      // Then
      expect(roomData).toBeDefined();
      for (const key of scoreKeys) {
        expect(registeredUsernames).toContain(key);
      }
    });

    it('should store room and client data in memory when instantiated', () => {
      // Given
      // Service is initialized

      // When
      const roomsStore = service['rooms'];
      const clientMap = service['clientRoomMap'];

      // Then
      expect(roomsStore).toBeInstanceOf(Map);
      expect(clientMap).toBeInstanceOf(Map);
    });
  });

  describe('scores', () => {
    /** Object.prototype から継承されるプロパティ名（予約語チェックを通るもの） */
    const inheritedNames = [
      'toString',
      'valueOf',
      'hasOwnProperty',
      'isPrototypeOf',
      'propertyIsEnumerable',
      'toLocaleString',
      '__defineGetter__',
      '__lookupGetter__',
    ];

    /**
     * 初期スコアの期待値を返す
     * @param username ユーザー名
     */
    const initialScore = (username: string) => ({
      username,
      civilScore: 0,
      militaryScore: 0,
      scienceScore: { gear: 0, compass: 0, tablet: 0 },
      commercialScore: 0,
      guildScore: 0,
      cityScore: 0,
      leaderScore: 0,
      coinScore: 0,
      wonderScore: 0,
    });

    it.each(inheritedNames)('should create an initial score when user "%s" joins a room', (username) => {
      // Given
      const clientId = 'client-1';

      // When
      const roomId = service.joinRoom(clientId, 'room', username);

      // Then
      const scores = service.getRoomData(roomId)?.scores ?? {};
      expect(Object.keys(scores)).toEqual([username]);
      expect(scores[username]).toEqual(initialScore(username));
    });

    it.each(inheritedNames)('should create an initial score when user "%s" is added to a room', (username) => {
      // Given
      const roomId = service.joinRoom('client-1', 'room', 'alice');

      // When
      service.addUserToRoom(roomId, username);

      // Then
      const scores = service.getRoomData(roomId)?.scores ?? {};
      expect(Object.keys(scores)).toEqual(['alice', username]);
      expect(scores[username]).toEqual(initialScore(username));
    });

    it.each(inheritedNames)('should update the score when user "%s" updates it', (username) => {
      // Given
      const roomId = service.joinRoom('client-1', 'room', username);

      // When
      const updated = service.updateScore(roomId, username, { civilScore: 5, militaryScore: -2 });

      // Then
      const expected = { ...initialScore(username), civilScore: 5, militaryScore: -2 };
      expect(updated).toEqual(expected);
      expect(service.getRoomData(roomId)?.scores[username]).toEqual(expected);
    });

    it.each(inheritedNames)('should return null when user "%s" has not joined the room', (username) => {
      // Given
      const roomId = service.joinRoom('client-1', 'room', 'alice');

      // When
      const updated = service.updateScore(roomId, username, { civilScore: 5 });

      // Then
      expect(updated).toBeNull();
      expect(Object.keys(service.getRoomData(roomId)?.scores ?? {})).toEqual(['alice']);
    });

    it('should keep the existing score when the same user rejoins after leaving', () => {
      // Given
      const roomId = service.joinRoom('client-1', 'room', 'toString');
      service.joinRoom('client-2', 'room', 'alice');
      service.updateScore(roomId, 'toString', { civilScore: 7 });
      service.leaveRoom('client-1');

      // When
      service.joinRoom('client-3', 'room', 'toString');

      // Then
      expect(service.getRoomData(roomId)?.scores['toString']?.civilScore).toBe(7);
    });

    it('should keep the other science values when only part of scienceScore is updated', () => {
      // Given
      const roomId = service.joinRoom('client-1', 'room', 'alice');
      service.updateScore(roomId, 'alice', { scienceScore: { gear: 1, compass: 2, tablet: 3 } });

      // When
      const updated = service.updateScore(roomId, 'alice', { scienceScore: { gear: 4 } });

      // Then
      expect(updated?.scienceScore).toEqual({ gear: 4, compass: 2, tablet: 3 });
    });

    it('should update every score field when all fields are sent', () => {
      // Given
      const roomId = service.joinRoom('client-1', 'room', 'alice');
      const update = {
        civilScore: 1,
        militaryScore: 2,
        scienceScore: { gear: 3, compass: 4, tablet: 5 },
        commercialScore: 6,
        guildScore: 7,
        cityScore: 8,
        leaderScore: 9,
        coinScore: 10,
        wonderScore: 11,
      };

      // When
      const updated = service.updateScore(roomId, 'alice', update);

      // Then
      const expected = { username: 'alice', ...update };
      expect(updated).toEqual(expected);
      expect(service.getRoomData(roomId)?.scores['alice']).toEqual(expected);
    });

    it('should return null when the room does not exist', () => {
      // Given
      const roomId = 'no-such-room';

      // When
      const updated = service.updateScore(roomId, 'alice', { civilScore: 1 });

      // Then
      expect(updated).toBeNull();
    });

    it('should deliver scores as an object keyed by username that survives JSON serialization', () => {
      // Given
      const roomId = service.joinRoom('client-1', 'room', 'alice');
      service.addUserToRoom(roomId, 'valueOf');
      service.updateScore(roomId, 'valueOf', { wonderScore: 9 });

      // When
      const delivered = JSON.parse(JSON.stringify(service.getRoomData(roomId)));

      // Then
      expect(delivered.scores).toEqual({
        alice: initialScore('alice'),
        valueOf: { ...initialScore('valueOf'), wonderScore: 9 },
      });
    });

    it('should not share score state between snapshots returned by getRoomData', () => {
      // Given
      const roomId = service.joinRoom('client-1', 'room', 'alice');
      const before = service.getRoomData(roomId);

      // When
      service.updateScore(roomId, 'alice', { civilScore: 3 });

      // Then
      expect(before?.scores['alice']?.civilScore).toBe(0);
      expect(service.getRoomData(roomId)?.scores['alice']?.civilScore).toBe(3);
    });
  });
});
