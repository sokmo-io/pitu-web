```toml
[acme]
email = "admin@example.com"

[[sites]]
host = "example.com"
redirect_from = ["www.example.com"]
public = "/srv/shop/current/public"
php = { socket = "/run/shop.sock", processes = 8 }

[[sites]]
host = "api.example.com"
port = 8001
```
