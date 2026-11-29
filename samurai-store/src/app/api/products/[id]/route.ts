import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/app/lib/db';
import { ProductData } from '@/types/product';

import path from 'path';
import { writeFile, rm } from 'fs/promises';

// #region 商品データの型定義

// // 商品データの型定義
// // Queryで取得したカラムにプロパティ名をあわせる
// // typeで定義したことにより、SQLの結果に対する書き間違えを防げる。(入力補完)
// // 型チェックによりあっていない箇所を実行前に見つけられる
// type product = {
    //     id: number;
    //     name: string;
    //     description?: string | null;
    //     price: number;
    //     stock: number;
    //     image_url?: string | null;
    //     review_avg?: number;     // 平均評価
    //     review_count?: number;   // 総レビュー数
    //     updated_at?: string;     // 最終更新日付(管理者向け)
    // };
    
// #endregion

// 基本型から変更なし
type Product = ProductData; 

// 指定IDの商品データを取得
// パスパラメーターを条件として使う

// export : 外部公開
// async  : 非同期関数
export async function GET(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    // URLのパラメータからIDを取得 ※await必要  Promiseで返却されるため
    //   const params = await context.params
    //   console.log(params);

    // Objectの分割代入
    const { id } = await context.params; // 分割代入{}

    // IDを数値に変換　10進数解釈
    const productId = parseInt(id, 10);

    // オリジナルで追加　　NaN(Not-a-Number)
    if (isNaN(productId)) {
        return NextResponse.json(
            { message: 'IDが不正です。' },
            { status: 400 }
        );
    }


    try {
        const result = await executeQuery<Product>('select * from products where id = ?;', [productId])
        if (result.length === 0) {
            return NextResponse.json({ message: '商品が見つかりませんでした。' }, { status: 404 });
        }
        return NextResponse.json(result[0]);
    } catch (error) {
        console.error('商品取得エラー', error);
        return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
    }
}


// 指定IDの商品データを更新
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  // URLのパラメータからIDを取得
  const { id } = await context.params;

  // IDを数値に変換
  const productId = parseInt(id, 10);

  try {
    // 既存の商品データを取得（存在確認）
    const existing = await executeQuery<Product>(
      'SELECT * FROM products WHERE id = ?;',
      [productId]
    );
    if (existing.length === 0) {
      return NextResponse.json(
        { message: '商品が見つかりませんでした。' },
        { status: 404 }
      );
    }
    const currentProduct = existing[0]; // 現状の商品データを取得

    // 画像ファイルを含むフォームデータを取得
    const formData = await request.formData();
    const name = formData.get('name')?.toString().trim() || '';
    const file = formData.get('imageFile') as File | null; // as File  TSの型アサーション（型の明示） File型のプロパティを使用可能
    const description = formData.get('description')?.toString().trim() || '商品の説明がありません。';
    const price = Number(formData.get('price'));
    const stock = Number(formData.get('stock'));
    const isFeatured = formData.get('isFeatured') === 'on';

    // 入力値のバリデーション（画像ファイルなしは許容）
    // NaN: Not a Number 数値として扱えない場合、True  数値と判断されたらfalse
    if (!name?.trim() || isNaN(price) || isNaN(stock)) {
      return NextResponse.json({ message: '必須項目が不足しています。' }, { status: 400 });
    }

    // 新旧の画像ファイル名
    const oldFileName = currentProduct.image_url;
    let newFileName = oldFileName; // 暫定的に既存ファイル名

    // 新しい画像ファイルがアップロードされた場合
    if (file && file.size > 0) {
      // 拡張子を安全に取得
      const ext = file.name.split('.').pop(); // 最後の取り除いた要素を返す　pop()はJS標準のArrayのメソッド
      // jpg, jpeg, png 以外は不可  ![].includes()
      // String.toLowerCase() 小文字に変換
      if (!ext || !['jpg', 'jpeg', 'png'].includes(ext.toLowerCase())) {
        return NextResponse.json({ message: '対応していないファイル形式です。' }, { status: 400 });
      }

      // 重複しないファイル名を生成
      const timestamp = Date.now(); // 現在の日付 1970年1月1日 UTCから現在までの経過ミリ秒
      // Math.floor 小数点切り捨て

      const random = Math.floor(Math.random() * 10000); // 0～9999の乱数  　0以上1未満の乱数を調整
      newFileName = `${timestamp}_${random}.${ext}`;

      // 保存先のファイルパスを構築
      // process.cwd() => 現在の作業ディレクトリ（絶対パス）
      // path.join() => 複数のパスを結合
      const newFilePath = path.join(process.cwd(), 'public/uploads', newFileName);

      // 新しいファイルを保存
      // arrayBuffer() ファイルの内容をArrayBuffer形式で取得
      // Buffer.from() ArrayBufferをNode.jsのBuffer形式に変換する
      const buffer = Buffer.from(await file.arrayBuffer());
      await writeFile(newFilePath, buffer); // Node.jsのファイル書き込み用の関数


      // 既存の画像ファイルがあれば削除
      if (oldFileName) {
        const oldFilePath = path.join(process.cwd(), 'public/uploads', oldFileName);
        try { // ファイルを削除
          // Node.jsのfsモジュールに含まれるrm()メソッドのこと
          await rm(oldFilePath);
        } catch (err) {
          console.error('画像ファイル削除エラー：', err);
        }
      }
    }

    // 商品情報をproductsテーブルで更新
    await executeQuery(`
      UPDATE products
      SET name = ?, image_url = ?, description = ?, price = ?, stock = ?, is_featured = ?
      WHERE id = ?;
    `, [name, newFileName ?? null, description, price, stock, isFeatured ? 1 : 0, productId]);

    return NextResponse.json({ message: '商品を編集しました。' }, { status: 200 });
  } catch (err) {
    console.error('商品更新エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}


// 指定IDの商品データを削除
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  // URLのパラメータからIDを取得
  const { id } = await context.params;

  // IDを数値に変換
  const productId = parseInt(id, 10);

  try {
    // 既存の商品データを取得（存在確認）
    const existing = await executeQuery<Product>(
      'SELECT * FROM products WHERE id = ?;',
      [productId]
    );

    // JS/TSでCountを使うことはない
    if (existing.length === 0) {
      return NextResponse.json(
        { message: '商品が見つかりませんでした。' },
        { status: 404 }
      );
    }
    const currentProduct = existing[0]; // 現状の商品データを取得

    // 画像ファイルがあれば削除
    if (currentProduct.image_url) {
      const filePath = path.join(process.cwd(), 'public/uploads', currentProduct.image_url);
      try { // ファイルを削除
        await rm(filePath);
      } catch (err) {
        console.error('画像ファイル削除エラー：', err);
      }
    }

    // DBから商品を削除
    await executeQuery(
      'DELETE FROM products WHERE id = ?;',
      [productId]
    );

    return NextResponse.json({ message: '商品を削除しました。' }, { status: 200 });
  } catch (err) {
    console.error('商品削除エラー：', err);
    return NextResponse.json(
      { message: 'サーバーエラーが発生しました。' },
      { status: 500 }
    );
  }
}