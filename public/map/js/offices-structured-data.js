const officesData = [
  {
    "id": "prague",
    "name": "EURO-CENTER PRAGUE",
    "type": "Holding / Medical Assistance Center",
    "coordinates": {
      "latitude": 50.0921674,
      "longitude": 14.4210527
    },
    "contact": {
      "phone": "+420 221 860 630",
      "holding_phone": "+420 221 860 330",
      "email": "czechrepublic@euro-center.com",
      "holding_emails": [
        "commercial@euro-center.com",
        "support@euro-center.com",
        "finance@euro-center.com"
      ],
      "fax": "+420 221 860 600"
    },
    "management": [
      {
        "name": "Marija Magdicova",
        "role": "General Manager"
      },
      {
        "name": "Chacik Gevorkjan",
        "role": "Head of Claims and Network",
        "department": "Network and claims department"
      }
    ],
    "address": {
      "legal_name": "Euro-Center Prague s.r.o.",
      "street": "Křižíkova 36a",
      "city": "Prague 8 - Karlín",
      "postal_code": "186 00",
      "country": "Czech Republic"
    },
    "office_hours": "24/7/365",
    "network_coverage": [
      "AL",
      "AT",
      "BE",
      "BA",
      "CZ",
      "HR",
      "EE",
      "DK",
      "FI",
      "DE",
      "HU",
      "IS",
      "IE",
      "XK",
      "LI",
      "LT",
      "LV",
      "LU",
      "MK",
      "ME",
      "NL",
      "NO",
      "RS",
      "SK",
      "SI",
      "SE",
      "CH",
      "GB",
      "GL",
      "RU",
      "UA",
      "BY",
      "MD",
      "AM",
      "GE",
      "AZ",
      "KZ",
      "UZ",
      "TJ",
      "TM"
    ]
  },
  {
    "id": "bangkok",
    "name": "EURO-CENTER BANGKOK",
    "type": "Medical Assistance Center",
    "coordinates": {
      "latitude": 13.756331,
      "longitude": 100.501762
    },
    "contact": {
      "phone": "+66 (0) 2569 0229",
      "email": "bangkok@euro-center.com",
      "fax": "+66 (0) 25 69 00 91"
    },
    "management": [
      {
        "name": "Roland Hohmann",
        "role": "Regional General Manager Asia"
      }
    ],
    "address": {
      "legal_name": "Euro-Center (Thailand) Co., Ltd.",
      "street": "188 Spring Tower Building, 22nd Floor, Phayathai Road",
      "city": "Ratchatewi District, Bangkok",
      "postal_code": "10400",
      "country": "Thailand"
    },
    "office_hours": "24/7/365",
    "network_coverage": [
      "BD",
      "MM",
      "KH",
      "IN",
      "ID",
      "KR",
      "LA",
      "MY",
      "MV",
      "NP",
      "PK",
      "PH",
      "TL",
      "SG",
      "LK",
      "TH",
      "VN",
      "BN",
      "BT",
      "IO"
    ]
  },
  {
    "id": "florida",
    "name": "EURO-CENTER FLORIDA",
    "type": "Local Euro-Center",
    "coordinates": {
      "latitude": 27.76598,
      "longitude": -81.4545265
    },
    "contact": {
      "phone": "+1 212 265 8522",
      "tollfree": "+1 800 844 3876",
      "email": "florida@euro-center.com",
      "fax": "+1 212 202 7527"
    },
    "management": [
      {
        "name": "Aline Estrella",
        "role": "Interim Regional General Manager Americas"
      }
    ],
    "address": {
      "legal_name": "Euro-Center USA, Inc.",
      "street": "7951 Southwest 6th Street",
      "floor_suite": "Ste 308",
      "city": "Plantation, FL",
      "postal_code": "33324",
      "country": "USA"
    },
    "office_hours": "Office hours. Outside office hours calls are answered by Euro-Center's global 24/7 assistance hubs.",
    "network_coverage": [
      "US",
      "CA"
    ]
  },
  {
    "id": "spaolo",
    "name": "EURO-CENTER SÃO PAULO",
    "type": "Local Euro-Center",
    "coordinates": {
      "latitude": -23.55052,
      "longitude": -46.633308
    },
    "contact": {
      "phone": "+55 11 3508-5000",
      "email": "latinamerica@euro-center.com"
    },
    "management": [
      {
        "name": "Aline Estrella",
        "role": "Interim Regional General Manager Americas"
      }
    ],
    "address": {
      "legal_name": "Euro-Center Ltda.",
      "street": "Rua Augusta 1598",
      "floor_suite": "Conjunto 33",
      "city": "São Paulo, Cerqueira César",
      "postal_code": "01304-001",
      "country": "Brazil"
    },
    "office_hours": "Office hours. Outside office hours calls are answered by Euro-Center's global 24/7 assistance hubs.",
    "network_coverage": [
      "AR",
      "BZ",
      "BO",
      "BR",
      "CL",
      "CO",
      "CR",
      "CU",
      "EC",
      "SV",
      "GF",
      "GT",
      "GY",
      "HN",
      "MX",
      "NI",
      "PA",
      "PY",
      "PE",
      "SR",
      "UY",
      "VE",
      "DO",
      "BB",
      "HT",
      "JM"
    ]
  },
  {
    "id": "mallorca",
    "name": "EURO-CENTER MALLORCA",
    "type": "Local Euro-Center",
    "coordinates": {
      "latitude": 39.56826,
      "longitude": 2.955231
    },
    "contact": {
      "phone": "+34 971 72 60 03",
      "email": "mallorca@euro-center.com",
      "fax": "+34 971 72 26 16"
    },
    "management": [
      {
        "name": "Hanne Stender",
        "role": "General Manager"
      }
    ],
    "address": {
      "legal_name": "Euro-Center, S.A. – Mallorca",
      "street": "Avda. Antonio Maura, 22",
      "city": "Palma de Mallorca",
      "postal_code": "07012",
      "country": "Spain"
    },
    "office_hours": "Office hours. Outside office hours calls are answered by Euro-Center's global 24/7 assistance hubs.",
    "network_coverage": [
      "ES",
      "PT",
      "FR",
      "IT",
      "AD",
      "MC",
      "SM",
      "VA",
      "GI"
    ]
  },
  {
    "id": "c_town",
    "name": "EURO-CENTER CAPE TOWN",
    "type": "Local Euro-Center",
    "coordinates": {
      "latitude": -33.92487,
      "longitude": 18.424055
    },
    "contact": {
      "phone": "+27 21 440 9999",
      "email": "capetown@euro-center.com"
    },
    "management": [
      {
        "name": "Hanne Bodil Smit",
        "role": "General Manager"
      }
    ],
    "address": {
      "legal_name": "Euro-Center Cape Town (Pty) Ltd.",
      "street": "The Terraces, Corner Bree and Waterkant Street",
      "floor_suite": "Suite O002, 1st floor",
      "city": "Cape Town",
      "postal_code": "8001",
      "country": "South Africa"
    },
    "office_hours": "Office hours. Outside office hours calls are answered by Euro-Center's global 24/7 assistance hubs.",
    "network_coverage": [
      "DZ",
      "AO",
      "BJ",
      "BW",
      "BF",
      "BI",
      "CM",
      "CV",
      "CF",
      "TD",
      "KM",
      "CG",
      "CD",
      "CI",
      "DJ",
      "GQ",
      "ER",
      "ET",
      "GA",
      "GM",
      "GH",
      "GN",
      "GW",
      "KE",
      "LS",
      "LR",
      "LY",
      "MG",
      "ML",
      "MW",
      "MR",
      "MU",
      "YT",
      "MA",
      "MZ",
      "NA",
      "NE",
      "NG",
      "RE",
      "RW",
      "ST",
      "SN",
      "SC",
      "SL",
      "SO",
      "ZA",
      "SS",
      "SD",
      "SZ",
      "TZ",
      "TG",
      "TN",
      "UG",
      "EH",
      "ZM",
      "ZW"
    ]
  },
  {
    "id": "istanbul",
    "name": "EURO-CENTER ISTANBUL",
    "type": "Local Euro-Center",
    "coordinates": {
      "latitude": 41.032197,
      "longitude": 28.958011
    },
    "contact": {
      "phone": "+90 212 922 0922",
      "email": "istanbul@euro-center.com"
    },
    "management": [
      {
        "name": "Sibel Özkan",
        "role": "Regional Operations Manager"
      }
    ],
    "address": {
      "legal_name": "Euro-Center Yerel Yardim Hizmetleri Ltd.",
      "street": "Fulya Mahallesi Büyükdere Caddesi, Quasar Plaza, No:76",
      "floor_suite": "Kat:13 Daire No:188",
      "city": "Şişli, Istanbul",
      "postal_code": "PK:34394",
      "country": "Turkey"
    },
    "office_hours": "Office hours. Outside office hours calls are answered by Euro-Center's global 24/7 assistance hubs.",
    "network_coverage": [
      "TR",
      "BG",
      "RO",
      "QA",
      "KW",
      "LB",
      "JO",
      "BH",
      "SA",
      "SY",
      "OM",
      "IQ",
      "IR",
      "YE",
      "AE"
    ]
  },
  {
    "id": "larnaca",
    "name": "EURO-CENTER LARNACA",
    "type": "Local Euro-Center",
    "coordinates": {
      "latitude": 34.924475,
      "longitude": 33.611416
    },
    "contact": {
      "phone": "+357-24 65 9860",
      "email": "cyprus@euro-center.com"
    },
    "management": [
      {
        "name": "Maria Coul",
        "role": "Regional Manager Mediterranean and Middle East"
      }
    ],
    "address": {
      "legal_name": "Euro-Center (Cyprus) Limited",
      "street": "12 Nikodemou Mylona Street",
      "floor_suite": "1st floor",
      "city": "Larnaca",
      "postal_code": "6050",
      "country": "Cyprus"
    },
    "office_hours": "Office hours. Outside office hours calls are answered by Euro-Center's global 24/7 assistance hubs.",
    "network_coverage": [
      "CY",
      "GR",
      "IL",
      "EG",
      "MT"
    ]
  },
  {
    "id": "bejing",
    "name": "EURO-CENTER BEIJING",
    "type": "Local Euro-Center",
    "coordinates": {
      "latitude": 39.931356,
      "longitude": 116.387144
    },
    "contact": {
      "phone": "+86 10 8455 9500",
      "email": "beijing@euro-center.com"
    },
    "management": [
      {
        "name": "Roland Hohmann",
        "role": "General Manager Asia"
      }
    ],
    "address": {
      "legal_name": "Euro-Center ERGO Consulting Limited",
      "street": "Room 1101 B, Shun Tak Tower (Xinde Jinghui Center), Building 11, No. 1 Xiangheyuan Street",
      "city": "Dongcheng District, Beijing",
      "postal_code": "CN-100028",
      "country": "China"
    },
    "office_hours": "Office hours. Outside office hours calls are answered by Euro-Center's global 24/7 assistance hubs.",
    "network_coverage": [
      "CN",
      "HK",
      "MO",
      "MN",
      "TW"
    ]
  },
  {
    "id": "sydney",
    "name": "EURO-CENTER SYDNEY",
    "type": "Local Euro-Center",
    "coordinates": {
      "latitude": -33.856017,
      "longitude": 151.209554
    },
    "contact": {
      "phone": "+61 2 8274 5700",
      "email": "sydney@euro-center.com",
      "fax": "+61 2 9884 9947"
    },
    "management": [
      {
        "name": "Bodil Fricke",
        "role": "General Manager"
      }
    ],
    "address": {
      "legal_name": "Euro-Center Sydney Pty Ltd",
      "street": "Suite 2, Level 8, South Tower, Chatswood Central, 1-5 Railway Street",
      "city": "Chatswood NSW, Sydney",
      "postal_code": "2067",
      "country": "Australia"
    },
    "office_hours": "Office hours. Outside office hours calls are answered by Euro-Center's global 24/7 assistance hubs.",
    "network_coverage": [
      "AU",
      "JP",
      "NZ",
      "FJ",
      "PG",
      "SB",
      "MH",
      "FM",
      "VU",
      "WS",
      "PW",
      "KI",
      "TV",
      "NR",
      "TO"
    ]
  },
  {
    "id": "helsinky",
    "name": "EURO-CENTER HELSINKI",
    "type": "Medical Assistance Center",
    "coordinates": {
      "latitude": 60.190499,
      "longitude": 24.91646
    },
    "contact": {
      "phone": "+358 9 431 501 12",
      "email": "helsinki@euro-center.com"
    },
    "management": [
      {
        "name": "Dr Jaana Suhonen",
        "role": "Business Director"
      }
    ],
    "address": {
      "legal_name": "EMA Finland Oy",
      "street": "Nuijamiestentie 3 C",
      "city": "Helsinki",
      "postal_code": "00400",
      "country": "Finland"
    },
    "office_hours": "24/7/365",
    "network_coverage": [
      "FI"
    ]
  },
  {
    "id": "katowice",
    "name": "EURO-CENTER KATOWICE",
    "type": "Local Euro-Center",
    "coordinates": {
      "latitude": 50.264893,
      "longitude": 19.023782
    },
    "contact": {
      "phone": "+48 32 720 0000",
      "email": "katowice@euro-center.com"
    },
    "management": [
      {
        "name": "Jan Kowalski",
        "role": "General Manager"
      }
    ],
    "address": {
      "legal_name": "Euro-Center BPO Katowice",
      "street": "Supersam, 3.pietro, ul. Księdza Piotra Skargi 6a",
      "city": "Katowice",
      "postal_code": "",
      "country": "Poland"
    },
    "office_hours": "Office hours. Outside office hours calls are answered by Euro-Center's global 24/7 assistance hubs.",
    "network_coverage": [
      "PL"
    ]
  }
];
