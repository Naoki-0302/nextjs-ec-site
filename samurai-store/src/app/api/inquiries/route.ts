// お問い合わせ　API

import { NextRequest, NextResponse } from "next/server";
import { executeQuery } from "@/app/lib/db"; // クエリ関数

export async function POST(request: NextRequest) {
    try {
        const { name, email, message } = await request.json();

        // バリデーション
        if (!name?.trim() || !email?.trim() || !message?.trim()) {
            return NextResponse.json(
                { message: 'すべての項目を入力してください。' },
                { status: 400 }
            );
        }

        await executeQuery(`insert into inquiries(name,email,message) values(?,?,?);`, [name, email, message]);

        return NextResponse.json({ message: 'お問い合わせを送信しました。' }, { status: 201 });

    } catch (error) {
        console.error('お問い合わせエラー：', error);
        return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
    }
}

export async function GET() {
    try {
        // id：降順　⇒　新しい順
        const inquiries = await executeQuery(
            `select * from inquiries order by id desc;`
        );

        return NextResponse.json(inquiries, { status: 200 });

    } catch (error) {
        console.error('お問い合わせ取得エラー:', error);

        return NextResponse.json(
            { message: 'サーバーエラーが発生しました。' },
            { status: 500 }
        );
    }
}

