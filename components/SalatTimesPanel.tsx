import React, { useState, useEffect, useRef } from 'react';

interface SalatTimesPanelProps {
  volume: number;
}

interface SalatRowProps {
  salatKey: string;
  arabicName: string;
  time: string;
  jamah?: string | null;
  isNonFardh?: boolean;
  hideOnNonFriday?: boolean;
}


interface SalatData {
  mosqueName: string;
  gregorianDate: {
    day: number;
    monthName: string;
    year: number;
    dayName: string;
    month: number;
  };
  hijriDate: {
    day: number;
    month: number;
    year: number;
    monthName: string;
    monthNameAr: string;
  };
  salatTimes: {
    ishraq: { time: string };
    zawal: { time: string };
  };
}




function SalatTimesPanel({ volume }: SalatTimesPanelProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [currentSalat, setCurrentSalat] = useState('');
  const [timeLimit, setTimeLimit] = useState('');
  const [timeRemaining, setTimeRemaining] = useState('00');
  const [scrollIndex, setScrollIndex] = useState(0);
  const [isFriday, setIsFriday] = useState(false);
const [salatData, setSalatData] = useState<SalatData | null>(null);
  const [temperature, setTemperature] = useState(25);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioFajrRef = useRef<HTMLAudioElement>(null);
const lastNotifiedSalat = useRef<string | null>(null);

  const lastAdhanTime = useRef(null);

  // Arrays de meses
  const GREGORIAN_MONTHS = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const HIJRI_MONTHS_AR = [
    'محرم', 'صفر', 'ربيع الأول', 'ربيع الثاني',
    'جمادى الأولى', 'جمادى الثانية', 'رجب', 'شعبان',
    'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'
  ];

  // Horários padrão (serão substituídos pela API)
  const [salatTimes, setSalatTimes] = useState({
    fajr: { name: 'الفجر', nameEn: 'Fajr', time: '04:01', jamah: '04:40', isFardh: true },
    ishraq: { name: 'الإشراق', nameEn: 'Ishraq', time: '05:40', jamah: null, isFardh: false },
    zawal: { name: 'الزوال', nameEn: 'Zawal', time: '11:37', jamah: null, isFardh: false },
    dhuhr: { name: 'الظهر', nameEn: 'Dhuhr', time: '11:37', jamah: '13:00', isFardh: true },
    jumah: { name: 'الجمعة', nameEn: 'Jumah', time: '13:00', jamah: '13:00', isFardh: true },
    asr: { name: 'العصر', nameEn: 'Asr', time: '16:07', jamah: '17:10', isFardh: true },
    maghrib: { name: 'المغرب', nameEn: 'Maghrib', time: '17:57', jamah: '17:57', isFardh: true },
    isha: { name: 'العشاء', nameEn: 'Isha', time: '19:23', jamah: '19:30', isFardh: true }
  });

  // Itens para rolagem
  const getScrollItems = () => {
    if (!salatData) {
      return [
        { type: 'text', content: 'Masjid Siratul Mustaquim', isArabic: false },
        { type: 'text', content: `${currentTime.getDate()} de ${GREGORIAN_MONTHS[currentTime.getMonth()]}`, isArabic: false },
        { type: 'text', content: String(currentTime.getFullYear()), isArabic: false }
      ];
    }

    const { gregorianDate, hijriDate } = salatData;
    
    return [
      { type: 'text', content: salatData.mosqueName || 'Masjid Siratul Mustaquim', isArabic: false },
      { type: 'text', content: `${gregorianDate.day} de ${gregorianDate.monthName}`, isArabic: false },
      { type: 'text', content: String(gregorianDate.year), isArabic: false },
      { type: 'text', content: `${hijriDate.day} ${hijriDate.monthNameAr}`, isArabic: true },
      { type: 'text', content: String(hijriDate.year), isArabic: false },
      { type: 'text', content: 'سبحان الله', isArabic: true },
      { type: 'text', content: 'الحمد لله', isArabic: true },
      { type: 'text', content: 'الله أكبر', isArabic: true },
      { type: 'salat', content: `Ishraq - ${salatTimes.ishraq.time}`, isArabic: false },
      { type: 'salat', content: `Zawal - ${salatTimes.zawal.time}`, isArabic: false }
    ];
  };

  // Carregar dados da API
  useEffect(() => {
    const loadSalatData = async () => {
      try {
        const response = await fetch('/api/salat-times');
        if (response.ok) {
          const data = await response.json();
          setSalatData(data);
          if (data.times) {
            setSalatTimes({
              fajr: { ...salatTimes.fajr, ...data.times.fajr },
              ishraq: { ...salatTimes.ishraq, ...data.times.ishraq },
              zawal: { ...salatTimes.zawal, ...data.times.zawal },
              dhuhr: { ...salatTimes.dhuhr, ...data.times.dhuhr },
              jumah: { ...salatTimes.jumah, ...data.times.jumah },
              asr: { ...salatTimes.asr, ...data.times.asr },
              maghrib: { ...salatTimes.maghrib, ...data.times.maghrib },
              isha: { ...salatTimes.isha, ...data.times.isha }
            });
          }
        }
      } catch (error) {
        console.error('Error loading salat data:', error);
      }
    };

    loadSalatData();
  }, []);

  // Solicitar permissão para notificações
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then(permission => {
        setNotificationsEnabled(permission === 'granted');
      });
    } else if (Notification.permission === 'granted') {
      setNotificationsEnabled(true);
    }
  }, []);

  // Converter hora string para minutos
  const timeToMinutes = (timeStr: string): number => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  };

  // Tocar Adhan
  const playAdhan = async (salatName: string): Promise<void> => {
    if (!notificationsEnabled) return;

    // Notificação do navegador
    new Notification(`Hora do ${salatName}`, {
      body: `É hora da oração de ${salatName}`,
      icon: '/masjid-icon.png',
      tag: salatName
    });

    // Tocar áudio (você precisa adicionar o arquivo de áudio)
    if (audioRef.current) {
      try {
        audioRef.current.volume = 0.7;
        await audioRef.current.play();
      } catch (error) {
        console.error('Error playing adhan:', error);
      }
    }
  };

  // Calcular qual salat está ativo
  const calculateSalatInfo = () => {
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const dayOfWeek = now.getDay();
    const friday = dayOfWeek === 5;
    setIsFriday(friday);

    const allTimes = friday ? [
      { key: 'fajr', ...salatTimes.fajr, minutes: timeToMinutes(salatTimes.fajr.time) },
      { key: 'ishraq', ...salatTimes.ishraq, minutes: timeToMinutes(salatTimes.ishraq.time) },
      { key: 'jumah', ...salatTimes.jumah, minutes: timeToMinutes(salatTimes.jumah.time) },
      { key: 'asr', ...salatTimes.asr, minutes: timeToMinutes(salatTimes.asr.time) },
      { key: 'maghrib', ...salatTimes.maghrib, minutes: timeToMinutes(salatTimes.maghrib.time) },
      { key: 'isha', ...salatTimes.isha, minutes: timeToMinutes(salatTimes.isha.time) }
    ] : [
      { key: 'fajr', ...salatTimes.fajr, minutes: timeToMinutes(salatTimes.fajr.time) },
      { key: 'ishraq', ...salatTimes.ishraq, minutes: timeToMinutes(salatTimes.ishraq.time) },
      { key: 'dhuhr', ...salatTimes.dhuhr, minutes: timeToMinutes(salatTimes.dhuhr.time) },
      { key: 'asr', ...salatTimes.asr, minutes: timeToMinutes(salatTimes.asr.time) },
      { key: 'maghrib', ...salatTimes.maghrib, minutes: timeToMinutes(salatTimes.maghrib.time) },
      { key: 'isha', ...salatTimes.isha, minutes: timeToMinutes(salatTimes.isha.time) }
    ];

    const fardhTimes = allTimes.filter(s => s.isFardh);

    let current = null;
    let nextTimeLimit = null;
    let nextFardh = null;

    // Encontrar salat atual
    for (let i = 0; i < allTimes.length; i++) {
      if (currentMinutes >= allTimes[i].minutes) {
        current = allTimes[i];
        nextTimeLimit = allTimes[i + 1] || allTimes[0];
      }
    }

    if (!current) {
      current = allTimes[allTimes.length - 1];
      nextTimeLimit = allTimes[0];
    }

    // Verificar se precisa tocar Adhan
    if (current && current.isFardh && lastNotifiedSalat.current !== current.key) {
      const timeDiff = currentMinutes - current.minutes;
      if (timeDiff >= 0 && timeDiff < 1) {
        playAdhan(current.nameEn);
        lastNotifiedSalat.current = current.key;
      }
    }

    // Encontrar próximo salat Fardh para Time Remaining
    for (let i = 0; i < fardhTimes.length; i++) {
      if (currentMinutes < fardhTimes[i].minutes) {
        nextFardh = fardhTimes[i];
        break;
      }
    }

    if (!nextFardh) {
      nextFardh = fardhTimes[0];
    }

    // Calcular Time Remaining
    const minutesUntilFardh = nextFardh.minutes > currentMinutes 
      ? nextFardh.minutes - currentMinutes 
      : (24 * 60 - currentMinutes) + nextFardh.minutes;

    if (minutesUntilFardh <= 20) {
      setTimeRemaining(String(minutesUntilFardh).padStart(2, '0'));
    } else {
      setTimeRemaining('00');
    }

    setCurrentSalat(current?.isFardh ? current.key : '');
    setTimeLimit(nextTimeLimit?.time || '');
  };

  // Efeito para rolagem
  useEffect(() => {
    const scrollTimer = setInterval(() => {
      setScrollIndex((prev) => (prev + 1) % getScrollItems().length);
    }, 4000);

    return () => clearInterval(scrollTimer);
  }, [salatData]);

  // Efeito para atualizar tempo
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
      calculateSalatInfo();
    }, 1000);

    calculateSalatInfo();
    return () => clearInterval(timer);
  }, [salatTimes]);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatDate = () => {
    const day = String(currentTime.getDate()).padStart(2, '0');
    const month = String(currentTime.getMonth() + 1).padStart(2, '0');
    return `${day}/${month}`;
  };

 const SalatRow: React.FC<SalatRowProps> = ({
  salatKey,
  arabicName,
  time,
  jamah,
  isNonFardh = false,
  hideOnNonFriday = false
}) => {
  const isActive = currentSalat === salatKey;
    
    if (hideOnNonFriday && !isFriday) return null;
    if (salatKey === 'dhuhr' && isFriday) return null;
    
    return (
      <div className={`flex items-center justify-between px-3 sm:px-4 py-2 ${isActive ? 'bg-green-900/30' : ''}`}>
        <div className="flex items-center gap-2 sm:gap-4 flex-1">
          <div className="flex flex-col">
            <span className={`font-mono text-2xl sm:text-3xl md:text-4xl tabular-nums ${
              isNonFardh ? 'text-yellow-600' : 'text-red-500'
            }`}>
              {time}
            </span>
            {jamah && (
              <span className="text-green-500 text-[10px] sm:text-xs font-mono mt-1">
                Jamat: {jamah}
              </span>
            )}
          </div>
          {isActive && (
            <div className="flex gap-1">
              <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-500 rounded-full animate-pulse"></div>
              <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-500 rounded-full animate-pulse delay-75"></div>
            </div>
          )}
        </div>
        <span className="text-white text-base sm:text-lg md:text-xl font-arabic">{arabicName}</span>
      </div>
    );
  };

  const scrollItems = getScrollItems();
  const currentScrollItem = scrollItems[scrollIndex % scrollItems.length];

  return (
    <div className="min-h-screen bg-gray-800 flex items-center justify-center p-2 sm:p-4">
      <div className="bg-gray-900 rounded-lg shadow-2xl w-full max-w-md overflow-hidden">
        {/* Audio element para Adhan */}
        <audio ref={audioRef} src="/adhan.mp3" preload="auto" />

        {/* Header com título árabe */}
        <div className="bg-gray-950 py-2 sm:py-3 text-center">
          <h1 className="text-green-500 text-xl sm:text-2xl font-arabic">اوقات الصلاة</h1>
        </div>

        {/* Relógio principal */}
        <div className="bg-black py-4 sm:py-6 text-center border-b-2 border-gray-700">
          <div className="text-red-500 font-mono text-4xl sm:text-5xl md:text-6xl tracking-wider">
            {formatTime(currentTime)}
          </div>
        </div>

        {/* Horários das orações */}
        <div className="py-2">
          <SalatRow 
            salatKey="fajr" 
            arabicName="الفجر" 
            time={salatTimes.fajr.time}
            jamah={salatTimes.fajr.jamah}
          />
          
          <SalatRow 
            salatKey="ishraq" 
            arabicName="الإشراق" 
            time={salatTimes.ishraq.time}
            jamah={null}
            isNonFardh={true}
          />
          
          <SalatRow 
            salatKey="dhuhr" 
            arabicName="الظهر" 
            time={salatTimes.dhuhr.time}
            jamah={salatTimes.dhuhr.jamah}
          />
          
          <SalatRow 
            salatKey="jumah" 
            arabicName="الجمعة" 
            time={salatTimes.jumah.time}
            jamah={salatTimes.jumah.jamah}
            hideOnNonFriday={true}
          />
          
          <SalatRow 
            salatKey="asr" 
            arabicName="العصر" 
            time={salatTimes.asr.time}
            jamah={salatTimes.asr.jamah}
          />
          
          <SalatRow 
            salatKey="maghrib" 
            arabicName="المغرب" 
            time={salatTimes.maghrib.time}
            jamah={salatTimes.maghrib.jamah}
          />
          
          <SalatRow 
            salatKey="isha" 
            arabicName="العشاء" 
            time={salatTimes.isha.time}
            jamah={salatTimes.isha.jamah}
          />
        </div>

        {/* Área de rolagem */}
        <div className="bg-gray-950 py-2 sm:py-3 text-center border-t-2 border-gray-700 overflow-hidden min-h-[48px] flex items-center justify-center">
          <div key={scrollIndex} className="animate-fade">
            <span className={`text-green-600 text-base sm:text-lg md:text-xl ${currentScrollItem?.isArabic ? 'font-arabic' : 'font-mono'}`}>
              {currentScrollItem?.content}
            </span>
          </div>
        </div>

        {/* Temperatura, Data, Time Remaining e Time Limit */}
        <div className="bg-black py-3 sm:py-4 px-4 sm:px-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="text-red-500 font-mono text-2xl sm:text-3xl">{temperature}°</span>
              <span className="text-green-600 font-mono text-lg sm:text-2xl">{formatDate()}</span>
            </div>
            <div className="text-right">
              <div className="text-white text-[10px] sm:text-xs">Time Remaining</div>
              <div className="text-yellow-500 font-mono text-xl sm:text-2xl font-bold">{timeRemaining}</div>
            </div>
          </div>
          
          <div className="flex justify-between items-center">
            <button
              onClick={() => {
                if (Notification.permission === 'default') {
                  Notification.requestPermission().then(permission => {
                    setNotificationsEnabled(permission === 'granted');
                  });
                }
              }}
              className="text-xs text-gray-400 hover:text-white transition-colors"
            >
              🔔 {notificationsEnabled ? 'Notificações ON' : 'Ativar Notificações'}
            </button>
            <div className="text-right">
              <div className="text-white text-[10px] sm:text-xs">Time Limit</div>
              <div className="text-green-500 font-mono text-base sm:text-xl">{timeLimit}</div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade {
          0% { opacity: 0; transform: translateX(20px); }
          10% { opacity: 1; transform: translateX(0); }
          90% { opacity: 1; transform: translateX(0); }
          100% { opacity: 0; transform: translateX(-20px); }
        }
        .animate-fade {
          animation: fade 4s ease-in-out;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        .animate-pulse {
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        .delay-75 {
          animation-delay: 0.075s;
        }
        .font-arabic {
          font-family: 'Traditional Arabic', 'Arabic Typesetting', serif;
        }
        @media (max-width: 640px) {
          .font-mono {
            letter-spacing: -0.05em;
          }
        }
      `}</style>
    </div>
  );
};

export default SalatTimesPanel;
