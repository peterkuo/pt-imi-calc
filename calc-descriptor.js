'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "pt-imi-calc",
  "revision": "1.2.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "PT",
    "jurisdiction": "Portugal (Autoridade Tributária e Aduaneira / Municípios)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Autoridade Tributária e Aduaneira (AT) — Código do IMI (CIMI Art. 112.º, Art. 112.º-A & Art. 120.º)",
    "officialUrl": "https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cimi/Pages/codigo-do-imi-indice.aspx",
    "checkedAt": "2027-01-01",
    "timeZone": "Europe/Lisbon",
    "sources": [
      "Portal das Finanças (AT) — Código do IMI: Art. 112.º (0.30%–0.45% urban municipal rate; 0.80% flat rural rate), Art. 112.º-A (IMI Familiar €30 / €70 / €140), Art. 120.º (1/2/3 installments at €100 / €500).",
      "Portal das Finanças (AT) — Consulta de Taxas de IMI por Município (2026)."
    ],
    "exclusions": [
      "Excludes AIMI (Adicional ao IMI) surcharge on aggregate urban residential VPT above €600,000 (€1,200,000 joint).",
      "Excludes temporary 3-year EBF Art. 46.º primary home exemption (VPT <= €125,000) and municipal surcharges on vacant/ruined properties (CIMI Art. 112.º n.º 3/8)."
    ],
    "assumptions": [
      "All EUR amounts use exact BigInt euro cents (1 EUR = 100 cents) with HALF_UP rounding to 2 decimal places.",
      "IMI Familiar (€30 / €70 / €140) applies only to urban primary residences (HPP) in participating municipalities and is capped at gross IMI so net IMI >= €0.00.",
      "Installment remainders (1–2 cents) are allocated to the earliest installment(s) so May + August + November equals annual IMI exactly."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "pt-imi-calc-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "pt2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "vptEur",
      "type": "money",
      "min": "1",
      "max": "5000000000",
      "default": "150000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "propertyType",
      "type": "enum",
      "options": [
        "urban",
        "rural"
      ],
      "default": "urban",
      "privacy": "private",
      "required": true
    },
    {
      "id": "municipalRatePct",
      "type": "decimal",
      "scale": 2,
      "min": "30",
      "max": "45",
      "default": "0.30",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "propertyUse",
      "type": "enum",
      "options": [
        "hpp",
        "secondary"
      ],
      "default": "hpp",
      "privacy": "private",
      "required": true
    },
    {
      "id": "dependents",
      "type": "integer",
      "min": "0",
      "max": "10",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "pt2026": {
      "zero": "0",
      "one": "1",
      "two": "2",
      "three": "3",
      "ruralRateBps": "80",
      "tenThousand": "10000",
      "fam1Cents": "3000",
      "fam2Cents": "7000",
      "fam3Cents": "14000",
      "inst1MaxCents": "10000",
      "inst2MaxCents": "50000",
      "validPropertyTypeTable": {
        "urban": "1",
        "rural": "1"
      },
      "isRuralTable": {
        "urban": "0",
        "rural": "1"
      },
      "validPropertyUseTable": {
        "hpp": "1",
        "secondary": "1"
      },
      "isHppTable": {
        "hpp": "1",
        "secondary": "0"
      }
    }
  },
  "nodes": [
    {
      "id": "guardVpt",
      "op": "round.clamp",
      "args": [
        "$in.vptEur"
      ],
      "hardMin": "1",
      "hardMax": "5000000000",
      "errorField": "vptEur"
    },
    {
      "id": "guardRate",
      "op": "round.clamp",
      "args": [
        "$in.municipalRatePct"
      ],
      "hardMin": "30",
      "hardMax": "45",
      "errorField": "municipalRatePct"
    },
    {
      "id": "guardDependents",
      "op": "round.clamp",
      "args": [
        "$in.dependents"
      ],
      "hardMin": "0",
      "hardMax": "10",
      "errorField": "dependents"
    },
    {
      "id": "propTypeValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validPropertyTypeTable",
        "$in.propertyType"
      ]
    },
    {
      "id": "guardPropType",
      "op": "round.clamp",
      "args": [
        "$n.propTypeValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "propertyType"
    },
    {
      "id": "propUseValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validPropertyUseTable",
        "$in.propertyUse"
      ]
    },
    {
      "id": "guardPropUse",
      "op": "round.clamp",
      "args": [
        "$n.propUseValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "propertyUse"
    },
    {
      "id": "isRuralFlag",
      "op": "lookup.exact",
      "args": [
        "$p.isRuralTable",
        "$in.propertyType"
      ],
      "requires": [
        "$n.guardPropType"
      ]
    },
    {
      "id": "isRural",
      "op": "logic.eq",
      "args": [
        "$n.isRuralFlag",
        "$p.one"
      ]
    },
    {
      "id": "isUrban",
      "op": "logic.not",
      "args": [
        "$n.isRural"
      ]
    },
    {
      "id": "isHppFlag",
      "op": "lookup.exact",
      "args": [
        "$p.isHppTable",
        "$in.propertyUse"
      ],
      "requires": [
        "$n.guardPropUse"
      ]
    },
    {
      "id": "isHpp",
      "op": "logic.eq",
      "args": [
        "$n.isHppFlag",
        "$p.one"
      ]
    },
    {
      "id": "effectiveRateBpsRaw",
      "op": "logic.if",
      "args": [
        "$n.isRural",
        "$p.ruralRateBps",
        "$in.municipalRatePct"
      ],
      "requires": [
        "$n.guardRate"
      ]
    },
    {
      "id": "effectiveRateBps",
      "op": "math.add",
      "args": [
        "$n.effectiveRateBpsRaw",
        "$p.zero"
      ]
    },
    {
      "id": "grossImiCents",
      "op": "math.mulDivRound",
      "args": [
        "$in.vptEur",
        "$n.effectiveRateBps",
        "$p.tenThousand"
      ],
      "rounding": "HALF_UP",
      "requires": [
        "$n.guardVpt"
      ]
    },
    {
      "id": "depGe3",
      "op": "logic.gte",
      "args": [
        "$in.dependents",
        "$p.three"
      ],
      "requires": [
        "$n.guardDependents"
      ]
    },
    {
      "id": "depEq2",
      "op": "logic.eq",
      "args": [
        "$in.dependents",
        "$p.two"
      ],
      "requires": [
        "$n.guardDependents"
      ]
    },
    {
      "id": "depEq1",
      "op": "logic.eq",
      "args": [
        "$in.dependents",
        "$p.one"
      ],
      "requires": [
        "$n.guardDependents"
      ]
    },
    {
      "id": "famByDep1",
      "op": "logic.if",
      "args": [
        "$n.depEq1",
        "$p.fam1Cents",
        "$p.zero"
      ]
    },
    {
      "id": "famByDep2",
      "op": "logic.if",
      "args": [
        "$n.depEq2",
        "$p.fam2Cents",
        "$n.famByDep1"
      ]
    },
    {
      "id": "famByDep3",
      "op": "logic.if",
      "args": [
        "$n.depGe3",
        "$p.fam3Cents",
        "$n.famByDep2"
      ]
    },
    {
      "id": "canApplyFamiliar",
      "op": "logic.and",
      "args": [
        "$n.isUrban",
        "$n.isHpp"
      ]
    },
    {
      "id": "imiFamiliarRawCents",
      "op": "logic.if",
      "args": [
        "$n.canApplyFamiliar",
        "$n.famByDep3",
        "$p.zero"
      ]
    },
    {
      "id": "imiFamiliarAppliedCents",
      "op": "math.min",
      "args": [
        "$n.grossImiCents",
        "$n.imiFamiliarRawCents"
      ]
    },
    {
      "id": "imiFamiliarEligible",
      "op": "logic.gt",
      "args": [
        "$n.imiFamiliarAppliedCents",
        "$p.zero"
      ]
    },
    {
      "id": "annualImiCents",
      "op": "math.sub",
      "args": [
        "$n.grossImiCents",
        "$n.imiFamiliarAppliedCents"
      ]
    },
    {
      "id": "effectiveTaxRateBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualImiCents",
        "$p.tenThousand",
        "$in.vptEur"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isZeroTax",
      "op": "logic.eq",
      "args": [
        "$n.annualImiCents",
        "$p.zero"
      ]
    },
    {
      "id": "gtZeroTax",
      "op": "logic.gt",
      "args": [
        "$n.annualImiCents",
        "$p.zero"
      ]
    },
    {
      "id": "lte100",
      "op": "logic.lte",
      "args": [
        "$n.annualImiCents",
        "$p.inst1MaxCents"
      ]
    },
    {
      "id": "gt100",
      "op": "logic.gt",
      "args": [
        "$n.annualImiCents",
        "$p.inst1MaxCents"
      ]
    },
    {
      "id": "lte500",
      "op": "logic.lte",
      "args": [
        "$n.annualImiCents",
        "$p.inst2MaxCents"
      ]
    },
    {
      "id": "isOneInst",
      "op": "logic.and",
      "args": [
        "$n.gtZeroTax",
        "$n.lte100"
      ]
    },
    {
      "id": "isTwoInst",
      "op": "logic.and",
      "args": [
        "$n.gt100",
        "$n.lte500"
      ]
    },
    {
      "id": "isThreeInst",
      "op": "logic.gt",
      "args": [
        "$n.annualImiCents",
        "$p.inst2MaxCents"
      ]
    },
    {
      "id": "instCount23",
      "op": "logic.if",
      "args": [
        "$n.isTwoInst",
        "$p.two",
        "$p.three"
      ]
    },
    {
      "id": "instCount123",
      "op": "logic.if",
      "args": [
        "$n.isOneInst",
        "$p.one",
        "$n.instCount23"
      ]
    },
    {
      "id": "installmentCountRaw",
      "op": "logic.if",
      "args": [
        "$n.isZeroTax",
        "$p.zero",
        "$n.instCount123"
      ]
    },
    {
      "id": "installmentCount",
      "op": "math.add",
      "args": [
        "$n.installmentCountRaw",
        "$p.zero"
      ]
    },
    {
      "id": "halfFloor",
      "op": "math.divRound",
      "args": [
        "$n.annualImiCents",
        "$p.two"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "halfCeil",
      "op": "math.sub",
      "args": [
        "$n.annualImiCents",
        "$n.halfFloor"
      ]
    },
    {
      "id": "thirdFloor",
      "op": "math.divRound",
      "args": [
        "$n.annualImiCents",
        "$p.three"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "thirdBaseSum",
      "op": "math.mul",
      "args": [
        "$n.thirdFloor",
        "$p.three"
      ]
    },
    {
      "id": "thirdRem",
      "op": "math.sub",
      "args": [
        "$n.annualImiCents",
        "$n.thirdBaseSum"
      ]
    },
    {
      "id": "thirdRemGe1",
      "op": "logic.gte",
      "args": [
        "$n.thirdRem",
        "$p.one"
      ]
    },
    {
      "id": "thirdRemGe2",
      "op": "logic.gte",
      "args": [
        "$n.thirdRem",
        "$p.two"
      ]
    },
    {
      "id": "thirdAdd1",
      "op": "logic.if",
      "args": [
        "$n.thirdRemGe1",
        "$p.one",
        "$p.zero"
      ]
    },
    {
      "id": "thirdAdd2",
      "op": "logic.if",
      "args": [
        "$n.thirdRemGe2",
        "$p.one",
        "$p.zero"
      ]
    },
    {
      "id": "thirdMay",
      "op": "math.add",
      "args": [
        "$n.thirdFloor",
        "$n.thirdAdd1"
      ]
    },
    {
      "id": "thirdAug",
      "op": "math.add",
      "args": [
        "$n.thirdFloor",
        "$n.thirdAdd2"
      ]
    },
    {
      "id": "may23",
      "op": "logic.if",
      "args": [
        "$n.isTwoInst",
        "$n.halfCeil",
        "$n.thirdMay"
      ]
    },
    {
      "id": "may123",
      "op": "logic.if",
      "args": [
        "$n.isOneInst",
        "$n.annualImiCents",
        "$n.may23"
      ]
    },
    {
      "id": "mayInstallmentCentsRaw",
      "op": "logic.if",
      "args": [
        "$n.isZeroTax",
        "$p.zero",
        "$n.may123"
      ]
    },
    {
      "id": "mayInstallmentCents",
      "op": "math.add",
      "args": [
        "$n.mayInstallmentCentsRaw",
        "$p.zero"
      ]
    },
    {
      "id": "augInstallmentCentsRaw",
      "op": "logic.if",
      "args": [
        "$n.isThreeInst",
        "$n.thirdAug",
        "$p.zero"
      ]
    },
    {
      "id": "augInstallmentCents",
      "op": "math.add",
      "args": [
        "$n.augInstallmentCentsRaw",
        "$p.zero"
      ]
    },
    {
      "id": "nov23",
      "op": "logic.if",
      "args": [
        "$n.isThreeInst",
        "$n.thirdFloor",
        "$p.zero"
      ]
    },
    {
      "id": "novInstallmentCentsRaw",
      "op": "logic.if",
      "args": [
        "$n.isTwoInst",
        "$n.halfFloor",
        "$n.nov23"
      ]
    },
    {
      "id": "novInstallmentCents",
      "op": "math.add",
      "args": [
        "$n.novInstallmentCentsRaw",
        "$p.zero"
      ]
    }
  ],
  "outputs": [
    {
      "id": "effectiveRateBps",
      "ref": "$n.effectiveRateBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "grossImiCents",
      "ref": "$n.grossImiCents",
      "type": "money",
      "primary": false
    },
    {
      "id": "imiFamiliarAppliedCents",
      "ref": "$n.imiFamiliarAppliedCents",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualImiCents",
      "ref": "$n.annualImiCents",
      "type": "money",
      "primary": true
    },
    {
      "id": "effectiveTaxRateBps",
      "ref": "$n.effectiveTaxRateBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "installmentCount",
      "ref": "$n.installmentCount",
      "type": "integer",
      "primary": false
    },
    {
      "id": "mayInstallmentCents",
      "ref": "$n.mayInstallmentCents",
      "type": "money",
      "primary": false
    },
    {
      "id": "augInstallmentCents",
      "ref": "$n.augInstallmentCents",
      "type": "money",
      "primary": false
    },
    {
      "id": "novInstallmentCents",
      "ref": "$n.novInstallmentCents",
      "type": "money",
      "primary": false
    },
    {
      "id": "isRural",
      "ref": "$n.isRural",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "imiFamiliarEligible",
      "ref": "$n.imiFamiliarEligible",
      "type": "boolean",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
