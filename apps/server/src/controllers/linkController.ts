import { Request, Response, RequestHandler } from 'express';
import { Link, ILink } from '../models/Link';
import type { AuthRequest } from '../middleware/auth';

export interface CreateLinkBody { name: string; url: string; segment_template?: string | null }
export interface LinkNameParams { name: string; [key: string]: string }
export interface LinkIdParams { id: string; [key: string]: string }
export interface UpdateLinkBody { url?: string; segment_template?: string | null }

export const createLink: RequestHandler<{}, ILink | { error: string }, CreateLinkBody> = async (req, res) => {
  try {
    const { name, url, segment_template } = req.body;
    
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
      segment_template: segment_template ?? null,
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

export const updateLink: RequestHandler<LinkIdParams, ILink | { error: string }, UpdateLinkBody> = async (req, res) => {
  try {
    const { id } = req.params;
    const { url, segment_template } = req.body;

    if (!url && typeof segment_template === 'undefined') {
      return res.status(400).json({ error: 'Nothing to update' });
    }

    // Basic URL validation when provided
    if (url) {
      try {
        new URL(url);
      } catch (e) {
        return res.status(400).json({ error: 'Invalid URL format' });
      }
    }

    const updated = await Link.update(Number(id), { url, segment_template: segment_template ?? undefined });
    res.status(200).json(updated);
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
    // With route pattern ":name(*)", Express puts the full path after /go/ into name,
    // decoding URI components (so %20 becomes space).
    // Examples of req.params.name:
    //  - "jira"
    //  - "jira my-team" (space argument)
    //  - "jira/my-team" (nested)
    const combined = (req.params.name || '').trim();

    // Split on '/' to handle nested names; first segment may include a space-based argument
    const pathSegments = combined.split('/').filter(Boolean);
    const first = pathSegments[0] || '';
    const restSegments = pathSegments.slice(1);

    // Handle optional space-separated argument within first segment
    const [baseName, ...spaceArgs] = first.split(' ').filter(Boolean);
    const spaceArg = spaceArgs.length > 0 ? spaceArgs.join(' ') : undefined;

    const fullNestedName = [baseName, ...restSegments].join('/');
    const restArg = restSegments.length > 0 ? restSegments[0] : undefined;

    // Precedence:
    // 1) Try exact nested link match (e.g., 'jira/my-team')
    let link = await Link.getByName(fullNestedName);

    // 2) Fallback to base name
    if (!link) {
      link = await Link.getByName(baseName);
    }

    if (!link) {
      return res.status(404).send('Link not found');
    }

    // Interpolate single segment if a segment_template is defined and we have an arg
    let destination = link.url;
    const tpl = link.segment_template || undefined;
    const segmentValue = spaceArg ?? restArg;
    if (tpl && segmentValue) {
      destination = tpl.replace('{segment}', encodeURIComponent(segmentValue));
    }

    // Track the redirect (you could add analytics here)
    const requestDescriptor = `/go/${combined}`;
    console.log(`Redirecting from ${requestDescriptor} to ${destination}`);

    res.redirect(destination);
  } catch (error) {
    console.error('Error redirecting:', error);
    res.status(500).send('Internal server error');
  }
};
