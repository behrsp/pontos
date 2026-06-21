import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const result = await query('SELECT * FROM category_covers');
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Error in GET /api/categories:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { category, image_url } = body;

    if (!category || !image_url) {
      return NextResponse.json({ error: 'Category and image_url are required' }, { status: 400 });
    }

    const sql = `
      INSERT INTO category_covers (category, image_url, updated_at)
      VALUES ($1, $2, CURRENT_TIMESTAMP)
      ON CONFLICT (category)
      DO UPDATE SET image_url = EXCLUDED.image_url, updated_at = CURRENT_TIMESTAMP
      RETURNING *
    `;
    const params = [category, image_url];
    const result = await query(sql, params);
    
    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('Error in POST /api/categories:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
