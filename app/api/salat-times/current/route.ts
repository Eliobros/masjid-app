import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const isFriday = now.getDay() === 5;

    const times = {
      fajr: { time: '04:01', minutes: 4 * 60 + 1 },
      dhuhr: { time: '11:37', minutes: 11 * 60 + 37 },
      jumah: { time: '13:00', minutes: 13 * 60 },
      asr: { time: '16:07', minutes: 16 * 60 + 7 },
      maghrib: { time: '17:57', minutes: 17 * 60 + 57 },
      isha: { time: '19:23', minutes: 19 * 60 + 23 }
    };

    let currentSalat = 'isha';
    let timeLimit = '04:01';
    let timeRemaining = 0;

    // Lógica simplificada
    if (currentMinutes >= times.isha.minutes) {
      currentSalat = 'isha';
      timeLimit = '04:01';
    } else if (currentMinutes >= times.maghrib.minutes) {
      currentSalat = 'maghrib';
      timeLimit = '19:23';
    } else if (currentMinutes >= times.asr.minutes) {
      currentSalat = 'asr';
      timeLimit = '17:57';
    } else if (currentMinutes >= (isFriday ? times.jumah.minutes : times.dhuhr.minutes)) {
      currentSalat = isFriday ? 'jumah' : 'dhuhr';
      timeLimit = '16:07';
    } else if (currentMinutes >= times.fajr.minutes) {
      currentSalat = 'fajr';
      timeLimit = isFriday ? '13:00' : '11:37';
    }

    return NextResponse.json({
      currentTime: now.toISOString(),
      currentSalat,
      timeLimit,
      timeRemaining,
      isFriday
    });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}