import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const now = new Date();
    const day = now.getDate();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    // 🔹 Faz a conversão Gregoriano → Hijri (data islâmica)
    const hijriRes = await fetch(
      `https://api.aladhan.com/v1/gToH/${day}-${month}-${year}`
    );
    const hijriData = await hijriRes.json();

    const hijri = hijriData?.data?.hijri;

    const salatData = {
      date: now.toISOString(),
      gregorianDate: {
        day,
        month,
        year,
        monthName: [
          'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
          'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
        ][month - 1],
        dayName: [
          'Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'
        ][now.getDay()]
      },
      hijriDate: {
        day: parseInt(hijri.day),
        month: parseInt(hijri.month.number),
        year: parseInt(hijri.year),
        monthName: hijri.month.en,
        monthNameAr: hijri.month.ar
      },
      times: {
        fajr: { time: '04:01', jamah: '04:40' },
        ishraq: { time: '05:40' },
        zawal: { time: '11:37' },
        dhuhr: { time: '11:37', jamah: '13:00' },
        jumah: { time: '13:00', jamah: '13:00' },
        asr: { time: '16:07', jamah: '17:10' },
        maghrib: { time: '17:57', jamah: '17:57' },
        isha: { time: '19:23', jamah: '19:30' }
      },
      mosqueName: 'Masjid Siratul Mustaquim'
    };

    return NextResponse.json(salatData);
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch salat times' },
      { status: 500 }
    );
  }
}
