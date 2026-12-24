import { Injectable } from '@angular/core';
import { Socket, io } from 'socket.io-client';
import { Observable, BehaviorSubject, Subject } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from '../auth/auth.service';

/** サーバーが ID トークンの検証に失敗したときに返すエラーメッセージ */
export const UNAUTHORIZED_ERROR = 'unauthorized';

/**
 * WebSocketサービス
 * バックエンドとのWebSocket通信を管理する
 */
@Injectable({
  providedIn: 'root',
})
export class WebSocketService {
  /**
   * Socket.IOクライアントインスタンス
   */
  private readonly socket: Socket;
  
  /**
   * 接続状態
   */
  private readonly connectionStatus = new BehaviorSubject<boolean>(false);
  
  /**
   * ルームデータ
   */
  private readonly roomData = new BehaviorSubject<any>(null);

  /**
   * 接続エラー（サーバーが接続を拒否したときのメッセージ）
   */
  private readonly connectionError = new Subject<string>();

  constructor(private readonly authService: AuthService) {
    // Socket.IOクライアントの初期化
    // auth を関数にすると、再接続のたびに呼ばれるので、その時点の ID トークンを送れる
    this.socket = io(environment.apiUrl, {
      transports: ['websocket'],
      autoConnect: false,
      auth: (callback) => {
        this.authService.getIdToken().then(
          (token) => callback(token ? { token } : {}),
          () => callback({}),
        );
      },
    });
    
    // 接続イベントのリスナー
    this.socket.on('connect', () => {
      console.log('WebSocket connected');
      this.connectionStatus.next(true);
    });
    
    // 切断イベントのリスナー
    this.socket.on('disconnect', () => {
      console.log('WebSocket disconnected');
      this.connectionStatus.next(false);
    });
    
    // 接続エラーのリスナー（ID トークンの検証に失敗した場合は UNAUTHORIZED_ERROR が届く）
    this.socket.on('connect_error', (error: Error) => {
      this.connectionError.next(error.message);
    });

    // ルームデータ更新イベントのリスナー
    this.socket.on('roomData', (data: any) => {
      this.roomData.next(data);
    });
  }

  /**
   * WebSocket接続を開始する
   */
  public connect(): void {
    if (!this.socket.connected) {
      this.socket.connect();
    }
  }

  /**
   * WebSocket接続を切断する
   */
  public disconnect(): void {
    if (this.socket.connected) {
      this.socket.disconnect();
    }
  }

  /**
   * ルームに参加する
   * @param roomName ルーム名
   * @param username ユーザー名
   * @returns ルーム参加結果のObservable
   */
  public joinRoom(roomName: string, username: string): Observable<any> {
    return new Observable((observer) => {
      this.socket.emit('joinRoom', { roomName, username }, (response: any) => {
        observer.next(response);
        observer.complete();
      });
    });
  }

  /**
   * スコアを更新する
   * @param username ユーザー名
   * @param score 更新するスコア
   * @returns スコア更新結果のObservable
   */
  public updateScore(username: string, score: any): Observable<any> {
    return new Observable((observer) => {
      this.socket.emit('updateScore', { username, score }, (response: any) => {
        observer.next(response);
        observer.complete();
      });
    });
  }

  /**
   * ユーザーを追加する
   * @param username ユーザー名
   * @returns ユーザー追加結果のObservable
   */
  public addUser(username: string): Observable<any> {
    return new Observable((observer) => {
      this.socket.emit('addUser', { username }, (response: any) => {
        observer.next(response);
        observer.complete();
      });
    });
  }

  /**
   * 接続状態のObservableを取得する
   * @returns 接続状態のObservable
   */
  public getConnectionStatus(): Observable<boolean> {
    return this.connectionStatus.asObservable();
  }

  /**
   * 接続エラーのObservableを取得する
   * @returns 接続エラーのメッセージのObservable
   */
  public getConnectionError(): Observable<string> {
    return this.connectionError.asObservable();
  }

  /**
   * ルームデータのObservableを取得する
   * @returns ルームデータのObservable
   */
  public getRoomData(): Observable<any> {
    return this.roomData.asObservable();
  }
}
