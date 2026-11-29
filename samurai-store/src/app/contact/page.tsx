'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ContactPage() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const [errorMessage, setErrorMessage] = useState('');

  // 送信ボタン押下時のイベントハンドラ
  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage('');

    try {
      // バックエンドへ送信
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        // HTML
        // inputタグ　name属性
        body: JSON.stringify({ name, email, message })
      });

      if (res.ok) {
        // 入力値初期化
        setName('');
        setEmail('');
        setMessage('');

        // 履歴を追加して画面遷移
        router.push('/?submitted=1');

      } else {
        const data = await res.json();
        setErrorMessage(data.message || '送信に失敗しました。');
      }

    } catch {
      setErrorMessage('通信エラーが発生しました。');
    }

  };

  // const inputStyle = 'w-full border border-gray-300 rounded p-2';

  // 入力欄の共通スタイル
  const inputStyle = 'w-full border border-gray-300 px-3 py-2 rounded-sm focus:ring-2 focus:ring-indigo-500';
  // ラベルの共通スタイル
  const labelStyle = "block font-bold mb-1";
  // バッジの共通スタイル (必須項目を示す)
  const badgeStyle = "ml-2 px-2 py-0.5 bg-red-500 text-white text-xs font-semibold rounded-md";



  return (
    <main className="w-full max-w-2xl mx-auto p-8">

      <Link href="/" className="text-indigo-600">
        ← トップページへ戻る
      </Link>

      <h1 className="text-center my-6">お問い合わせ</h1>

      {errorMessage && (
        <p className="bg-red-100 text-red-600 p-3 mb-4">
          {errorMessage}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>

          <label 
            htmlFor="name"
            className={labelStyle}
          >
            氏名<span className={badgeStyle}>必須</span>
          </label>

          <input
            id="name"
            name="name"
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            className={inputStyle}
            required
          />

        </div>

        <div>
          <label
           htmlFor="email"
           className={labelStyle}
           >
            メールアドレス<span className={badgeStyle}>必須</span>
            </label>

          <input
            id="email"
            name="email"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className={inputStyle}
            required
          />
        </div>

        <div>
          <label 
          htmlFor="message"
          className={labelStyle}
          >
            お問い合わせ内容<span className={badgeStyle}>必須</span>
            </label>
          
          <textarea
            id="message"
            name="message"
            value={message}
            onChange={e => setMessage(e.target.value)}
            className={inputStyle}
            rows={5}
            required
          />
        </div>

        <button
          type="submit"
          className="w-full bg-indigo-500 text-white px-6 py-2 rounded"
        >
          送信
        </button>

      </form>
    </main>
  );
}