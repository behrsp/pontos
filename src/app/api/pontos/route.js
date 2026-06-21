import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search');

    let sql = 'SELECT * FROM pontos';
    const params = [];
    const conditions = [];

    if (category) {
      params.push(category);
      conditions.push(`category = $${params.length}`);
    }

    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(title ILIKE $${params.length} OR lyrics ILIKE $${params.length})`);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += ' ORDER BY title ASC';

    const result = await query(sql, params);
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Error in GET /api/pontos:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { title, category, lyrics, youtube_url, image_url } = body;

    if (!title || !category || !lyrics) {
      return NextResponse.json({ error: 'Title, category, and lyrics are required' }, { status: 400 });
    }

    const sql = `
      INSERT INTO pontos (title, category, lyrics, youtube_url, image_url)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    const params = [title, category, lyrics, youtube_url || null, image_url || null];
    
    const result = await query(sql, params);
    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error) {
    console.error('Error in POST /api/pontos:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
