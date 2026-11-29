'use client'; // クライアント（ブラウザ）側で動作

import Image from 'next/image';
import Link from 'next/link';

// 別コンポーネントでの流用を可能とする
// 商品カードコンポーネントに渡すデータ（props）の型定義
// ?: 省略可能なプロパティ
export interface ProductCardProps {
  id: string; // 商品ID
  title: string; // 商品タイトル
  price: number; // 商品価格

  imageUrl?: string; // 商品画像URL
  imageSize?: 300 | 400; // 画像サイズ 300 or 400のみ　Union型

  rating?: number; // レビュー評価（平均）
  reviewCount?: number; // 総レビュー数

  showCartButton?: boolean; // 「カートへ」の有無
  className?: string; // 外部からのスタイル調整用（CSS)
}

// 商品カードの共通コンポーネント
// propsの取り出し方：分割代入、props: props用型 >> props.各プロパティ
export default function ProductCard({
  id,
  title,
  price,
  imageUrl,
  imageSize = 300,
  rating,
  reviewCount,
  showCartButton = false,
  className = ''
}: ProductCardProps) {

  // 画像の指定がなければダミー画像を表示
  // const finalImageUrl = imageUrl || '/images/no-image.jpg';
  const finalImageUrl = imageUrl
    ? `/uploads/${imageUrl}`
    : '/images/no-image.jpg';

  return (
    <div className={`
      flex flex-col bg-white max-w-sm w-full p-2
      ${className}
    `}>

      <Link href={`/products/${id}`}>
        <Image
          src={finalImageUrl}
          alt={title || '商品画像'}
          width={imageSize}
          height={imageSize}
          className='w-full object-contain aspect-square'
        />
      </Link>

      <div className='flex flex-col'>
        <h3 className='text-sm font-semibold leading-tight mb-1'>{title}</h3>
        {rating !== undefined && reviewCount !== undefined && (
          <p>☆☆☆☆☆（-件）</p>
        )}
        <div className='flex justify-between items-center w-full mt-2'>
           <p className="text-lg font-bold">¥{price.toLocaleString()}</p>
          {showCartButton && <button className='
          border border-indigo-500 hover:bg-indigo-400
          text-indigo-500 hover:text-white
          py-2 px-4 rounded-sm'>カートへ</button>}

        </div>
      </div>
    </div>
  )
}