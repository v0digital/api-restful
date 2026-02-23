// src/app/api/billing/route.ts
import { proxy } from '@/proxy';
import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
    return await proxy(request);
}

export async function POST(request: NextRequest) {
    return await proxy(request);
}

export async function PUT(request: NextRequest) {
    return await proxy(request);
}

export async function DELETE(request: NextRequest) {
    return await proxy(request);
}