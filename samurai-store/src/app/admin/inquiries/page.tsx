import Link from 'next/link';

// お問い合わせデータの型定義
type Inquiry = {
  id: number;
  name: string;
  email: string;
  message: string;
  created_at: string;
};

export default async function AdminInquiriesPage() {

  // お問い合わせAPIからデータを取得
  const res = await fetch(`${process.env.BASE_URL}/api/inquiries`,
    { cache: 'no-store' }
  );

  if (!res.ok) {
    return <p>お問い合わせ情報の取得に失敗しました。</p>;
  }

  const inquiries: Inquiry[] = await res.json();

  // テーブルの共通スタイル
  const tableStyle = 'px-5 py-3 border-b border-gray-300';

  return (
    <main className="w-full max-w-7xl mx-auto p-8">

      <Link href="/admin/products" className="text-indigo-600">
        ← 商品一覧ページに戻る
      </Link>

      <h1 className="text-center my-6">
        お問い合わせ一覧
      </h1>

      <div className="shadow-lg rounded-lg overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-200 text-gray-700 text-left">
              <th className={tableStyle}>ID</th>
              <th className={tableStyle}>氏名</th>
              <th className={tableStyle}>メールアドレス</th>
              <th className={tableStyle}>お問い合わせ内容</th>
              <th className={tableStyle}>送信日時</th>
            </tr>
          </thead>

          <tbody>
            {inquiries.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-5">
                  お問い合わせ情報がありません。
                </td>
              </tr>
            ) : (
              inquiries.map(inquiry => (
                <tr key={inquiry.id} className="hover:bg-gray-100">
                  <td className={tableStyle}>{inquiry.id}</td>
                  <td className={tableStyle}>{inquiry.name}</td>
                  <td className={tableStyle}>{inquiry.email}</td>
                  <td className={`${tableStyle} whitespace-pre-wrap`}>
                    {inquiry.message}
                  </td>
                  <td className={tableStyle}>
                    {new Date(inquiry.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}