import { NextRequest, NextResponse } from 'next/server';
import { calculateSaju, getBirthLocations } from '@/lib/saju-engine';
import type { SajuInput } from '@/types/saju';

/**
 * POST /api/saju
 * 사주 계산 API
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // 필수 필드 검증
    const requiredFields: (keyof SajuInput)[] = [
      'year', 'month', 'day', 'hour', 'minute',
      'gender', 'birthRegion'
    ];

    for (const field of requiredFields) {
      if (body[field] === undefined || body[field] === null) {
        return NextResponse.json(
          { success: false, error: `필수 항목이 누락되었습니다: ${field}` },
          { status: 400 }
        );
      }
    }

    // 기본값 설정
    const input: SajuInput = {
      year: Number(body.year),
      month: Number(body.month),
      day: Number(body.day),
      hour: Number(body.hour),
      minute: Number(body.minute),
      gender: body.gender,
      isLunar: body.isLunar ?? false,
      birthRegion: body.birthRegion,
      isYajasi: body.isYajasi ?? false,
      isHourUnknown: body.isHourUnknown ?? false,
      name: body.name,
    };

    // 사주 계산
    const result = calculateSaju(input);

    if (!result.success) {
      return NextResponse.json(result, { status: 400 });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('API 오류:', error);

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { success: false, error: '잘못된 JSON 형식입니다.' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: '서버 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/saju
 * 지역 목록 조회
 */
export async function GET() {
  try {
    const locations = getBirthLocations();
    return NextResponse.json({ success: true, data: locations });
  } catch (error) {
    console.error('지역 목록 조회 오류:', error);
    return NextResponse.json(
      { success: false, error: '지역 목록을 불러올 수 없습니다.' },
      { status: 500 }
    );
  }
}
