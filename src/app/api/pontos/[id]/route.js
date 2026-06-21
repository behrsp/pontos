import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const result = await query('SELECT * FROM pontos WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Ponto não encontrado' }, { status: 404 });
    }
    
    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('Error in GET /api/pontos/[id]:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { title, category, lyrics, youtube_url, image_url } = body;

    if (!title || !category || !lyrics) {
      return NextResponse.json({ error: 'Title, category, and lyrics are required' }, { status: 400 });
    }

    const sql = `
      UPDATE pontos
      SET title = $1, category = $2, lyrics = $3, youtube_url = $4, image_url = $5
      WHERE id = $6
      RETURNING *
    `;
    const dbParams = [title, category, lyrics, youtube_url || null, image_url || null, id];
    
    const result = await query(sql, dbParams);
    
    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Ponto não encontrado' }, { status: 404 });
    }
    
    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('Error in PUT /api/pontos/[id]:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const result = await query('DELETE FROM pontos WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Ponto não encontrado' }, { status: 404 });
    }
    
    return NextResponse.json({ message: 'Ponto excluído com sucesso', deleted: result.rows[0] });
  } catch (error) {
    console.error('Error in DELETE /api/pontos/[id]:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
