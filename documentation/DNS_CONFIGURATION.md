# DNS Configuration for Go Links

To make go/links work in a production environment, you'll need to configure your DNS settings properly. This document outlines the necessary steps.

## Overview

The go/links service relies on a special DNS configuration that redirects requests for `go/something` to your go/links server. This is typically done by:

1. Setting up a dedicated subdomain (e.g., `go.company.com`)
2. Configuring internal DNS to resolve `go` to this subdomain
3. Setting up your web server to handle the redirects

## Detailed Configuration Steps

### 1. Internal DNS Configuration

#### Option A: Using DNS Wildcards

Configure your internal DNS server to use a wildcard record:

```
*.go.company.com  IN  A  <IP_OF_YOUR_GOLINKS_SERVER>
go.company.com    IN  A  <IP_OF_YOUR_GOLINKS_SERVER>
```

#### Option B: Using a Dedicated "go" Hostname

```
go  IN  A  <IP_OF_YOUR_GOLINKS_SERVER>
```

### 2. Web Server Configuration

#### For Nginx (server listens on port 3333)

```nginx
server {
    listen 80;
    server_name go.company.com;

    location / {
        proxy_pass http://localhost:3333;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

#### For Apache (server listens on port 3333)

```apache
<VirtualHost *:80>
    ServerName go.company.com

    ProxyPreserveHost On
    ProxyPass / http://localhost:3333/
    ProxyPassReverse / http://localhost:3333/
</VirtualHost>
```

### 3. HTTPS Configuration (Recommended)

For production use, secure your go/links service with HTTPS:

1. Obtain an SSL certificate for `go.company.com`
2. Configure your web server to use HTTPS
3. Set up automatic redirects from HTTP to HTTPS

### 4. Client-Side Configuration Options

#### Browser Extension

Create a simple browser extension that:
- Intercepts URLs starting with `go/`
- Redirects them to `http://go.company.com/go/`

#### PAC File

Use a Proxy Auto-Configuration (PAC) file:

```javascript
function FindProxyForURL(url, host) {
    if (host === "go") {
        return "PROXY go.company.com:80";
    }
    return "DIRECT";
}
```

#### Local /etc/hosts Configuration (development)

For individual developers, add entries to `/etc/hosts` so `go` resolves to your local machine:

```
127.0.0.1 go
# Optional conveniences:
127.0.0.1 go.local
127.0.0.1 golinks.local
```

Notes:

- The Go Links server listens on port `3333` by default. Hosts entries do not include ports; they only map names to IPs.
- In development, the React UI runs via Vite on `http://localhost:5173`, but all go redirects and APIs originate from the server at `http://localhost:3333`.
- In production, your reverse proxy (Nginx/Apache) should forward to the Node server on `localhost:3333`.

## Testing Your Configuration

1. After setting up DNS, try accessing `go/` in your browser
2. It should redirect to your go/links server
3. Try creating a link (e.g., `go/test` → `https://example.com`)
4. Test the link by navigating to `go/test`

## Troubleshooting

- **DNS not resolving**: Check your DNS configuration and flush your DNS cache
- **Server not responding**: Ensure your go/links server is running and accessible
- **Redirects not working**: Check your web server configuration and logs
- **HTTPS issues**: Verify your SSL certificate is valid and properly installed
