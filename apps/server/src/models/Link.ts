import { get, run, all } from '@golinks/database';

export interface ILink {
  id?: number;
  name: string;
  url: string;
  created_at?: string;
  updated_at?: string;
  created_by?: string;
  is_active?: boolean;
  segment_template?: string | null;
}

export class Link {
  static async create(link: Omit<ILink, 'id' | 'created_at' | 'updated_at'>): Promise<ILink> {
    const { lastID } = await run(
      'INSERT INTO links (name, url, created_by, segment_template) VALUES (?, ?, ?, ?)',
      [
        link.name,
        link.url,
        link.created_by || 'system',
        link.segment_template ?? null,
      ]
    );
    return this.getById(lastID);
  }

  static async getByName(name: string): Promise<ILink | undefined> {
    return get<ILink>('SELECT * FROM links WHERE name = ? AND is_active = 1', [name]);
  }

  static async getByNameAny(name: string): Promise<ILink | undefined> {
    return get<ILink>('SELECT * FROM links WHERE name = ?', [name]);
  }

  static async getById(id: number): Promise<ILink> {
    const link = await get<ILink>('SELECT * FROM links WHERE id = ?', [id]);
    if (!link) throw new Error('Link not found');
    return link;
  }

  static async getAll(): Promise<ILink[]> {
    return all<ILink>('SELECT * FROM links WHERE is_active = 1');
  }

  static async update(id: number, updates: Partial<ILink>): Promise<ILink> {
    const validUpdates = Object.entries(updates).filter(
      ([key]) => !['id', 'created_at', 'created_by', 'name'].includes(key)
    );
    
    if (validUpdates.length === 0) {
      throw new Error('No valid fields to update');
    }
    
    const setClause = validUpdates.map(([key]) => `${key} = ?`).join(', ');
    const values = validUpdates.map(([, value]) => value);
    values.push(id);
    
    await run(
      `UPDATE links SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      values
    );
    
    return this.getById(id);
  }

  static async delete(id: number): Promise<void> {
    await run('UPDATE links SET is_active = 0 WHERE id = ?', [id]);
  }

  static async reactivate(name: string, url: string): Promise<ILink> {
    await run(
      'UPDATE links SET url = ?, is_active = 1, updated_at = CURRENT_TIMESTAMP WHERE name = ?',
      [url, name]
    );
    const reactivated = await this.getByName(name);
    if (!reactivated) throw new Error('Failed to reactivate link');
    return reactivated;
  }
}
