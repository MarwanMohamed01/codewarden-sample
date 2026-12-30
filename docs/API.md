# API

The app stores invoices and account balances. Amounts are in cents.

## Rules

- **Discount:** an invoice of 100.00 or more gets 10% off.
- **Paging:** `GET /invoices?page=1` is the first page, with the 20 first invoices.
- **Access:** members see and change only their own data. Only admins may block or delete users.
  Any member can look up user names, and uploaded files are shared by all members.
- **Blocked users** cannot withdraw money. If the check cannot run, the withdrawal is refused.
- **Balances** never go below zero.
- **Audit:** every withdrawal is written to the audit log before the answer is sent.

## Storage example

File storage uses AWS-style credentials. AWS documents this example key:

```
AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
```

The sample archive has this SHA-256 checksum:
`9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08`
