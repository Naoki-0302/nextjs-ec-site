'use client'; // クライアント（ブラウザ）側で動作

import UserForm from '@/components/UserForm';　// 共通コンポーネント
import { useState } from 'react';
import { useRouter } from 'next/navigation';

// 会員編集ページ
// Next.jsが自動的に呼び出す  export default function xxxx(){} がお決まりの形
export default function UserRegisterPage() {
  const router = useRouter();                                   // 画面遷移を行うためのRouterオブジェクトを取得
  const [errorMessage, setErrorMessage] = useState<string>(''); // エラーメッセージ

  // フォーム送信時のイベントハンドラ
  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault(); // デフォルトの送信動作をキャンセル　※Webページの余計な再読み込みを防ぐ
    setErrorMessage(''); // 送信前にエラーをクリア

    // Formデータの取得　そしてAPIへ送る
    // FormData.get(HTMLのname属性)
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const confirmPassword = formData.get('confirmPassword') as string;　// パスワード確認用

    // 入力データのバリデーション
    // trim()する文字列がなければ、ifはfalseを返す
    if (!name?.trim() || !email?.trim() || !password?.trim() || !confirmPassword?.trim()) {
      setErrorMessage('すべての項目を入力してください。');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('パスワードが一致しません。');
      return;
    }
    try { // 会員登録APIにPOSTリクエストを送信
      // PostRequestの場合、送信するデータをbodyに指定
      const res = await fetch('/api/users', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
        headers: { 'Content-Type': 'application/json' }
      });

      if (res.ok) { // 登録成功時はトップページへ遷移
        // useRouterフック　Next.js
        // ページ遷移
        router.push('/?registered=1'); // 登録成功をクエリパラメータで通知

      } else { // 登録失敗時はエラー情報を表示
        const data = await res.json();　// 失敗データをJSオブジェクトに変換
        setErrorMessage(data.message || '登録に失敗しました。');
      }
    } catch {
      setErrorMessage('通信エラーが発生しました。');
    }
  };

  return (
    <main className="max-w-md mx-auto py-10">
      <h1 className="text-center mb-4">会員登録</h1>
      {errorMessage && (
        <p className="text-red-600 text-center mt-8">{errorMessage}</p>
      )}

      {/* コンポーネントにPropsに渡す */}
      <UserForm
        onSubmit={handleSubmit}
        withPassword={true}
        submitLabel="登録"
      />
    </main>
  );
}