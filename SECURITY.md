# Security Policy

## Supported Versions

Use this section to tell people about which versions of your project are
currently being supported with security updates.

| Version | Supported          |
| ------- | ------------------ |
| 5.1.x   | :white_check_mark: |
| 5.0.x   | :x:                |
| 4.0.x   | :white_check_mark: |
| < 4.0   | :x:                |

## Reporting a Vulnerability

Use this section to tell people how to report a vulnerability.

Tell them where to go, how often they can expect to get an update on a
reported vulnerability, what to expect if the vulnerability is accepted or
declined, etc.
STRIPON Security Policy

Supported Versions

The latest version of STRIPON is the supported version.

Reporting Security Issues

If you discover a security vulnerability, report it privately to the repository owner.

Do not publish passwords, Firebase API secrets, private keys, access tokens, or user information in public issues.

Authentication

STRIPON must use Firebase Authentication to verify signed-in users.

Database Security

Firestore Security Rules must prevent unauthorized users from reading or modifying private user data.

User Access

- Only authenticated users may access protected Profile and Inbox features.
- Users must only modify data they are authorized to access.
- Public content must not expose private account information.

Code Protection

Changes to the main branch should be reviewed before merging whenever possible.
