# ChillBuzz

ChillBuzz is a full-stack cold drink storefront with a responsive browsing experience, product filtering, cart management, coupons, and checkout flow.

## Features

- Browse cold drinks by category and search term
- Filter products by sugar-free options
- Add and update cart items
- Apply coupon codes at checkout
- Place orders through a REST API
- View recently placed orders
- Responsive interface for desktop and mobile

## Run locally

Requires Node.js.

```bash
npm install
npm start
```

Open `http://localhost:3000`.

Set a custom port with:

```bash
PORT=8080 npm start
```

On Windows PowerShell:

```powershell
$env:PORT=8080
npm start
```

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Check server status |
| `GET` | `/api/products` | List products |
| `POST` | `/api/coupons/validate` | Validate a coupon and calculate the discount |
| `GET` | `/api/orders` | Retrieve the 20 most recent orders |
| `POST` | `/api/orders` | Place an order |

Product filtering supports `category` and `q` query parameters:

```text
/api/products?category=zero-sugar
/api/products?q=cola
```

Example coupon codes:

- `FIZZ20`
- `CHILL50`
- `FIRSTDRINK`

## Project structure

```text
server.js             Node.js HTTP server and API
public/               Browser application assets
data/products.json    Product catalog
data/orders.json      Stored orders, created at runtime
```