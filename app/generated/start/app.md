```sh
mkdir public
echo 'Hello from the application' > public/index.html
python3 -m http.server 8001 --bind 127.0.0.1 --directory public
```
