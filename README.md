# VILLAIN

Detección de honeytokens proactiva para tu infraestructura.

## Qué es VILLAIN?

Un sistema que te avisa apenas alguien toca tus credenciales, secrets o tokens. Creás un honeytoken (falso pero realista), lo distribuyes donde no debería ser encontrado, y cuando alguien — o algo — lo toca, recibís una alerta inmediata con los datos desde donde y cuando se abrio.

## Para quién es?

- Devs que quieren saber si sus credenciales filtraron
- equipos de seguridad que necesitan detectar amenazas internas
- cualquiera que quiera mantener un ojo extra en su infraestructura

## Instalación

```bash
# Backend
cd backend
cp .env.example .env
npm install
npx prisma migrate dev
npm run dev

# Frontend
cd frontend
npm install
npm run dev
```

## Stack

- **Frontend**: React, TypeScript, Tailwind, Zustand, Framer Motion
- **Backend**: Node.js, Express, Prisma, PostgreSQL
- **Auth**: JWT + TOTP (MFA)

## Seguridad

- Contraseñas hasheadas con Argon2
- Rate limiting incluido
- Helmet para headers seguros
- Sanitización de queries
- MFA obligatorio recomendado

## License

eres libre de mejorar el software
