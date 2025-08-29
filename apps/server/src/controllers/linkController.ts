import { Request, Response, RequestHandler } from 'express';
import { Link, ILink } from '../models/Link';
import type { AuthRequest } from '../middleware/auth';

export interface CreateLinkBody { name: string; url: string }
export interface LinkNameParams { name: string; [key: string]: string }
export interface LinkIdParams { id: string; [key: string]: string }

export const createLink: RequestHandler<{}, ILink | { error: string }, CreateLinkBody> = async (req, res) => {
  try {
    const { name, url } = req.body;
    
    if (!name || !url) {
      return res.status(400).json({ error: 'Name and URL are required' });
    }

    // Basic URL validation
    try {
      new URL(url);
    } catch (e) {
      return res.status(400).json({ error: 'Invalid URL format' });
    }

    // If an inactive link exists, reactivate instead of creating a new row
    const existingAny = await Link.getByNameAny(name);
    if (existingAny) {
      if (existingAny.is_active) {
        return res.status(409).json({ error: 'Link with this name already exists' });
      }
      const reactivated = await Link.reactivate(name, url);
      return res.status(200).json(reactivated);
    }

    const newLink = await Link.create({
      name,
      url,
      created_by: (req as AuthRequest).user?.email || 'anonymous'
    });

    res.status(201).json(newLink);
  } catch (error) {
    console.error('Error creating link:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getLink: RequestHandler<LinkNameParams, ILink | { error: string }> = async (req, res) => {
  try {
    const { name } = req.params;
    const link = await Link.getByName(name);
    
    if (!link) {
      return res.status(404).json({ error: 'Link not found' });
    }
    
    res.json(link);
  } catch (error) {
    console.error('Error getting link:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getAllLinks: RequestHandler<{}, ILink[] | { error: string }> = async (_req, res) => {
  try {
    const links = await Link.getAll();
    res.json(links);
  } catch (error) {
    console.error('Error getting links:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export type UpdateLinkBody = Partial<Omit<ILink, 'id' | 'created_at' | 'created_by'>>;
export const updateLink: RequestHandler<LinkIdParams, ILink | { error: string }, UpdateLinkBody> = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    // Don't allow updating the name through this endpoint
    if (updates.name) {
      return res.status(400).json({ error: 'Cannot update link name' });
    }

    const updatedLink = await Link.update(Number(id), updates);
    res.json(updatedLink);
  } catch (error) {
    console.error('Error updating link:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteLink: RequestHandler<LinkIdParams, void | { error: string }> = async (req, res) => {
  try {
    const { id } = req.params;
    await Link.delete(Number(id));
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting link:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const redirectLink: RequestHandler<LinkNameParams> = async (req, res) => {
  try {
    const { name } = req.params;
    const link = await Link.getByName(name);
    
    if (!link) {
      return res.status(404).send('Link not found');
    }
    
    // Track the redirect (you could add analytics here)
    console.log(`Redirecting from /go/${name} to ${link.url}`);
    
    res.redirect(link.url);
  } catch (error) {
    console.error('Error redirecting:', error);
    res.status(500).send('Internal server error');
  }
};
