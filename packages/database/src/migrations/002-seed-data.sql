-- Seed data for the golinks database

-- Insert some initial links
INSERT OR IGNORE INTO links (name, url, created_by) VALUES 
('example', 'https://example.com', 'system'),
('github', 'https://github.com', 'system'),
('google', 'https://google.com', 'system'),
('docs', 'https://docs.google.com', 'system');
