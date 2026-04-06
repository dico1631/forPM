import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";

// 회원가입 시 User 프로필 생성
export async function POST(request: NextRequest) {
  const { id, email, name, department } = await request.json();

  const user = await prisma.user.upsert({
    where: { id },
    update: { name, department },
    create: { id, email, name, department },
  });

  return Response.json({ user });
}
