import { SignJWT, jwtVerify, type JWTPayload } from 'jose';

// 環境変数から秘密鍵を取得（存在しない場合はエラーにする）
const SECRET_KEY = process.env.JWT_SECRET;
if (!SECRET_KEY) throw new Error('環境変数JWT_SECRETが設定されていません。');
const secret = new TextEncoder().encode(SECRET_KEY); // Uint8Arrayに変換

// トークン生成
// payload：通信データにおける本体部分　ユーザーID　メールアドレス
export function generateToken(payload: JWTPayload): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' }) // 暗号化アルゴリズム「HS256」
    .setIssuedAt()                        // トークン発行日時指定
    .setExpirationTime('1h')　            // 有効期限
    .sign(secret); 　　　　　            　// 秘密鍵を使って署名・token生成
}

// トークン検証（失敗した場合はnullを返す）
// payloadを返却する
export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret, { algorithms: ['HS256'] });
    return payload;

  } catch (err) {
    console.error('jwtVerify失敗：', err);
    return null;
  }
}