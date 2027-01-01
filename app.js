if (document.body.classList.contains('auth-body')) {
  const registerForm = document.querySelector('.register-form');
  const continueButton = document.querySelector('#create-account-button');

  continueButton.addEventListener('click', () => {
    if (!registerForm.reportValidity()) return;

    const patient = {
      name: registerForm.elements.name.value.trim(),
      age: registerForm.elements.age.value,
      gender: registerForm.elements.gender.value,
      mobile: registerForm.elements.phone.value.trim()
    };

    try {
      sessionStorage.setItem('aclPatient', JSON.stringify(patient));
    } catch (_) {
      // The tests page still allows these details to be entered manually.
    }
    window.location.href = 'tests.html';
  });

}

if (document.body.classList.contains('tests-body')) {
  const patientFields = {
    name: document.querySelector('#patient-name'),
    age: document.querySelector('#patient-age'),
    gender: document.querySelector('#patient-gender'),
    mobile: document.querySelector('#patient-mobile'),
    referredBy: document.querySelector('#patient-referred-by')
  };

  try {
    const savedPatient = JSON.parse(sessionStorage.getItem('aclPatient') || 'null');
    if (savedPatient) {
      patientFields.name.value = savedPatient.name || '';
      patientFields.age.value = savedPatient.age || '';
      patientFields.gender.value = savedPatient.gender || '';
      patientFields.mobile.value = savedPatient.mobile || '';
      patientFields.referredBy.value = savedPatient.referredBy || '';
    }
  } catch (_) {
    // The report fields remain available for manual entry if browser storage is unavailable.
  }

  document.querySelector('#print-date').textContent = new Date().toLocaleDateString();

  const cbcCalculationFields = {
    hb: document.querySelector('#cbc-hb'),
    pcv: document.querySelector('#cbc-pcv'),
    rbc: document.querySelector('#cbc-rbc'),
    tlc: document.querySelector('#cbc-tlc'),
    eosinophils: document.querySelector('#cbc-eosinophils'),
    mcv: document.querySelector('#cbc-mcv'),
    mch: document.querySelector('#cbc-mch'),
    mchc: document.querySelector('#cbc-mchc'),
    absoluteEosinophils: document.querySelector('#cbc-abs-eos')
  };

  function readNumericField(field) {
    const rawValue = field.value.trim().replace(/,/g, '').replace(/%/g, '');
    if (!rawValue) return null;
    const numericValue = Number(rawValue);
    return Number.isFinite(numericValue) ? numericValue : null;
  }

  function writeCalculatedField(field, value, decimalPlaces) {
    field.value = Number.isFinite(value) ? value.toFixed(decimalPlaces) : '';
  }

  function updateCalculatedCbcResults() {
    const hb = readNumericField(cbcCalculationFields.hb);
    const pcvInput = readNumericField(cbcCalculationFields.pcv);
    const rbc = readNumericField(cbcCalculationFields.rbc);
    const tlc = readNumericField(cbcCalculationFields.tlc);
    const eosinophils = readNumericField(cbcCalculationFields.eosinophils);
    const pcvPercent = pcvInput !== null && pcvInput > 0 && pcvInput <= 1
      ? pcvInput * 100
      : pcvInput;

    writeCalculatedField(
      cbcCalculationFields.mcv,
      pcvPercent !== null && pcvPercent > 0 && rbc !== null && rbc > 0
        ? (pcvPercent * 10) / rbc
        : NaN,
      1
    );
    writeCalculatedField(
      cbcCalculationFields.mch,
      hb !== null && hb > 0 && rbc !== null && rbc > 0
        ? (hb * 10) / rbc
        : NaN,
      1
    );
    writeCalculatedField(
      cbcCalculationFields.mchc,
      hb !== null && hb > 0 && pcvPercent !== null && pcvPercent > 0
        ? (hb * 100) / pcvPercent
        : NaN,
      1
    );
    writeCalculatedField(
      cbcCalculationFields.absoluteEosinophils,
      tlc !== null && tlc > 0 && eosinophils !== null && eosinophils >= 0
        ? (tlc * eosinophils) / 100
        : NaN,
      0
    );
  }

  ['hb', 'pcv', 'rbc', 'tlc', 'eosinophils'].forEach(fieldName => {
    cbcCalculationFields[fieldName].addEventListener('input', updateCalculatedCbcResults);
  });
  updateCalculatedCbcResults();

  const lipidCalculationFields = {
    total: document.querySelector('#lipid-total'),
    hdl: document.querySelector('#lipid-hdl'),
    triglyceride: document.querySelector('#lipid-triglyceride'),
    ldl: document.querySelector('#lipid-ldl'),
    vldl: document.querySelector('#lipid-vldl'),
    totalToHdlRatio: document.querySelector('#lipid-tc-hdl'),
    ldlToHdlRatio: document.querySelector('#lipid-ldl-hdl')
  };

  function updateCalculatedLipidResults() {
    const total = readNumericField(lipidCalculationFields.total);
    const hdl = readNumericField(lipidCalculationFields.hdl);
    const triglyceride = readNumericField(lipidCalculationFields.triglyceride);
    const validBaseResults = total !== null && total > 0 && hdl !== null && hdl > 0;
    const validFriedewaldResults = triglyceride !== null && triglyceride >= 0 && triglyceride < 400;
    const vldl = validFriedewaldResults ? triglyceride / 5 : NaN;
    const ldl = validBaseResults && validFriedewaldResults ? total - hdl - vldl : NaN;

    writeCalculatedField(lipidCalculationFields.vldl, vldl, 1);
    writeCalculatedField(lipidCalculationFields.ldl, ldl, 1);
    writeCalculatedField(
      lipidCalculationFields.totalToHdlRatio,
      validBaseResults ? total / hdl : NaN,
      2
    );
    writeCalculatedField(
      lipidCalculationFields.ldlToHdlRatio,
      validBaseResults && Number.isFinite(ldl) ? ldl / hdl : NaN,
      2
    );
  }

  ['total', 'hdl', 'triglyceride'].forEach(fieldName => {
    lipidCalculationFields[fieldName].addEventListener('input', updateCalculatedLipidResults);
  });
  updateCalculatedLipidResults();

  const bilirubinCalculationFields = {
    total: document.querySelector('#lft-bili-total'),
    direct: document.querySelector('#lft-bili-direct'),
    indirect: document.querySelector('#lft-bili-indirect')
  };

  function updateCalculatedBilirubin() {
    const total = readNumericField(bilirubinCalculationFields.total);
    const direct = readNumericField(bilirubinCalculationFields.direct);
    writeCalculatedField(
      bilirubinCalculationFields.indirect,
      total !== null && direct !== null ? total - direct : NaN,
      2
    );
  }

  ['total', 'direct'].forEach(fieldName => {
    bilirubinCalculationFields[fieldName].addEventListener('input', updateCalculatedBilirubin);
  });
  updateCalculatedBilirubin();

  const proteinCalculationFields = {
    total: document.querySelector('#lft-protein'),
    albumin: document.querySelector('#lft-albumin'),
    globulin: document.querySelector('#lft-globulin')
  };

  function updateCalculatedGlobulin() {
    const totalProtein = readNumericField(proteinCalculationFields.total);
    const albumin = readNumericField(proteinCalculationFields.albumin);
    writeCalculatedField(
      proteinCalculationFields.globulin,
      totalProtein !== null && albumin !== null ? totalProtein - albumin : NaN,
      2
    );
  }

  ['total', 'albumin'].forEach(fieldName => {
    proteinCalculationFields[fieldName].addEventListener('input', updateCalculatedGlobulin);
  });
  updateCalculatedGlobulin();

  function getResultOutOfRange(field) {
    const resultText = field.value.trim().replace(/,/g, '').replace(/%/g, '');
    const result = resultText ? Number(resultText) : NaN;
    const referenceText = field.closest('tr')?.lastElementChild?.textContent.trim() || '';
    if (!Number.isFinite(result) || !referenceText) return null;

    const numberPattern = '([0-9][0-9,]*(?:\\.[0-9]+)?)';
    const rangePattern = new RegExp(`${numberPattern}\\s*(?:–|—|-|to)\\s*${numberPattern}`, 'gi');
    const genderRangePattern = new RegExp(`\\b(male|female)\\s*${numberPattern}\\s*(?:–|—|-|to)\\s*${numberPattern}`, 'gi');
    const genderRanges = [...referenceText.matchAll(genderRangePattern)].map(match => ({
      gender: match[1].toLowerCase(),
      min: Number(match[2].replace(/,/g, '')),
      max: Number(match[3].replace(/,/g, ''))
    }));
    let ranges = [...referenceText.matchAll(rangePattern)].map(match => [
      Number(match[1].replace(/,/g, '')),
      Number(match[2].replace(/,/g, ''))
    ]);

    if (genderRanges.length) {
      const gender = patientFields.gender.value.trim().toLowerCase();
      const matchingGenderRanges = genderRanges.filter(range => gender.includes(range.gender));
      ranges = (matchingGenderRanges.length ? matchingGenderRanges : genderRanges)
        .map(range => [range.min, range.max]);
    }

    if (ranges.length) {
      const scale = /\blakh\b/i.test(referenceText) ? 100000 : 1;
      return !ranges.some(([min, max]) => result >= min * scale && result <= max * scale);
    }

    const greaterThan = referenceText.match(/(?:more than|greater than|above|>\s*=?|≥)\s*([0-9][0-9,]*(?:\.[0-9]+)?)/i);
    if (greaterThan) {
      const threshold = Number(greaterThan[1].replace(/,/g, ''));
      const inclusive = /(?:at least|>=|≥)/i.test(referenceText);
      return inclusive ? result < threshold : result <= threshold;
    }

    const lessThan = referenceText.match(/(?:less than|under|below|<\s*=?|≤)\s*([0-9][0-9,]*(?:\.[0-9]+)?)/i);
    if (lessThan) {
      const threshold = Number(lessThan[1].replace(/,/g, ''));
      const inclusive = /(?:at most|<=|≤)/i.test(referenceText);
      return inclusive ? result > threshold : result >= threshold;
    }

    return null;
  }

  function updateOutOfRangeMark(field) {
    const isOutOfRange = getResultOutOfRange(field);
    field.classList.toggle('out-of-range', isOutOfRange === true);
  }

  function updateAllOutOfRangeMarks() {
    document.querySelectorAll('.catalog-body input:not([type="checkbox"])')
      .forEach(updateOutOfRangeMark);
  }

  document.addEventListener('input', event => {
    if (event.target.matches('.catalog-body input:not([type="checkbox"])')) {
      updateOutOfRangeMark(event.target);
    }
  });
  patientFields.gender.addEventListener('change', updateAllOutOfRangeMarks);
  updateAllOutOfRangeMarks();

  function printSelectedTests(includeLabHeader) {
    const groups = [...document.querySelectorAll('.catalog-group')];
    const checkedGroups = groups.filter(group => group.querySelector('summary input[type="checkbox"]').checked);
    const resultFields = group => [...group.querySelectorAll('.catalog-body input:not([type="checkbox"]), .catalog-body select, .catalog-body textarea')];
    const hasPrintableValue = field => {
      const includeCalculated = !field.readOnly || field.closest('tr')?.querySelector('.include-calculated-result')?.checked;
      return includeCalculated && String(field.value).trim() !== '';
    };
    const selectedGroups = checkedGroups.filter(group => resultFields(group).some(hasPrintableValue));

    if (!selectedGroups.length) {
      window.alert('Enter at least one result in a selected test before printing.');
      return;
    }

    const reportDate = new Date().toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
    });
    const referredDate = new Date().toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    });

    groups.forEach(group => {
      const isSelected = selectedGroups.includes(group);
      group.classList.remove('print-selected', 'print-first', 'print-no-header', 'print-pagination-source');
      if (isSelected && !group.matches('.special-test-group')) {
        group.classList.add('print-selected');
        if (!includeLabHeader) group.classList.add('print-no-header');
      }
      group.querySelectorAll('.print-empty-row').forEach(row => row.classList.remove('print-empty-row'));
    });

    const printGroups = [];
    selectedGroups.forEach(group => {
      if (!group.matches('.special-test-group')) {
        printGroups.push(group);
        return;
      }

      group.classList.add('print-pagination-source');
      const sourceRows = [...group.querySelectorAll('.catalog-body tbody tr')].filter(row =>
        row.querySelector('input:not([type="checkbox"]), select, textarea'));
      let insertionPoint = group;

      for (let start = 0; start < sourceRows.length; start += 19) {
        const keepRows = new Set(sourceRows.slice(start, start + 19).map((_, index) => start + index));
        const page = group.cloneNode(true);
        page.classList.remove('print-first', 'print-no-header', 'print-pagination-source');
        page.classList.add('print-selected', 'print-pagination-copy');
        if (!includeLabHeader) page.classList.add('print-no-header');

        const sourceFields = [...group.querySelectorAll('.catalog-body input:not([type="checkbox"]), .catalog-body select, .catalog-body textarea')];
        const pageFields = [...page.querySelectorAll('.catalog-body input:not([type="checkbox"]), .catalog-body select, .catalog-body textarea')];
        sourceFields.forEach((field, index) => {
          if (pageFields[index]) pageFields[index].value = field.value;
        });

        const pageRows = [...page.querySelectorAll('.catalog-body tbody tr')].filter(row =>
          row.querySelector('input:not([type="checkbox"]), select, textarea'));
        pageRows.forEach((row, index) => {
          if (!keepRows.has(index)) row.remove();
        });

        page.querySelectorAll('.special-test-group-row').forEach(row => {
          const relatedIds = row.textContent.trim() === 'DLC'
            ? ['special-polymorphs', 'special-lymphocytes', 'special-eosinophils', 'special-monocytes', 'special-basophils']
            : ['special-dengue-igm', 'special-dengue-igg', 'special-dengue-ns1'];
          if (!relatedIds.some(id => page.querySelector(`#${id}`))) row.remove();
        });

        page.querySelectorAll('.cbc-table-wrap').forEach(tableWrap => {
          if (!tableWrap.querySelector('tbody tr input:not([type="checkbox"]), tbody tr select, tbody tr textarea')) {
            tableWrap.remove();
          }
        });

        insertionPoint.after(page);
        insertionPoint = page;
        printGroups.push(page);
      }
    });

    printGroups[0].classList.add('print-first');
    printGroups.forEach(group => {
      group.querySelectorAll('tbody tr').forEach(row => {
        const rowFields = [...row.querySelectorAll('input:not([type="checkbox"]), select, textarea')];
        if (rowFields.length && !rowFields.some(hasPrintableValue)) {
          row.classList.add('print-empty-row');
        }
      });
      const cbcDlcLabel = group.querySelector('.cbc-dlc-label');
      if (cbcDlcLabel) {
        const dlcValues = ['cbc-neutrophils', 'cbc-lymphocytes', 'cbc-eosinophils', 'cbc-monocytes', 'cbc-basophils'];
        if (!dlcValues.some(id => hasPrintableValue(group.querySelector(`#${id}`)))) {
          cbcDlcLabel.classList.add('print-empty-row');
        }
      }
      const headerTemplate = document.querySelector('#print-page-header-template').content;
      const reportHeader = includeLabHeader
        ? headerTemplate.firstElementChild.cloneNode(true)
        : headerTemplate.querySelector('.patient-details').cloneNode(true);
      if (!includeLabHeader) reportHeader.classList.add('print-only-patient-details');
      reportHeader.querySelector('.print-patient-name').textContent = patientFields.name.value.trim() || '—';
      reportHeader.querySelector('.print-patient-age').textContent = patientFields.age.value.trim() ? `${patientFields.age.value.trim()} Yrs` : '—';
      reportHeader.querySelector('.print-patient-gender').textContent = patientFields.gender.value || '—';
      reportHeader.querySelector('.print-patient-mobile').textContent = patientFields.mobile.value.trim() || '—';
      reportHeader.querySelector('.print-patient-referred-by').textContent = patientFields.referredBy.value.trim() || '—';
      reportHeader.querySelector('.print-referred-date').textContent = referredDate;
      reportHeader.querySelector('.print-patient-date').textContent = reportDate;
      if (includeLabHeader) {
        reportHeader.querySelector('.print-page-date').textContent = reportDate;
        reportHeader.querySelector('.print-no-header-date-row').remove();
      }
      group.insertBefore(reportHeader, group.querySelector('summary'));
      const titleSource = group.querySelector('.catalog-title');
      const testHeading = document.createElement('div');
      testHeading.className = 'print-test-heading';
      const testName = document.createElement('strong');
      testName.textContent = titleSource.querySelector('b').textContent.trim();
      testHeading.append(testName);
      group.insertBefore(testHeading, group.querySelector('.catalog-body'));
      if (includeLabHeader) {
        const signature = document.querySelector('#print-signature-template').content.firstElementChild.cloneNode(true);
        group.append(signature);
      }
    });
    window.print();
  }

  document.querySelector('#print-selected-tests').addEventListener('click', () => printSelectedTests(true));
  document.querySelector('#print-without-header').addEventListener('click', () => printSelectedTests(false));


  window.addEventListener('afterprint', () => {
    document.querySelectorAll('.catalog-group.print-selected').forEach(group => group.classList.remove('print-selected', 'print-first', 'print-no-header'));
    document.querySelectorAll('.print-pagination-copy').forEach(group => group.remove());
    document.querySelectorAll('.print-pagination-source').forEach(group => group.classList.remove('print-pagination-source'));
    document.querySelectorAll('.print-empty-row').forEach(row => row.classList.remove('print-empty-row'));
    document.querySelectorAll('.print-signature').forEach(signature => signature.remove());
    document.querySelectorAll('.print-page-header').forEach(header => header.remove());
    document.querySelectorAll('.print-only-patient-details').forEach(details => details.remove());
    document.querySelectorAll('.print-test-heading').forEach(heading => heading.remove());
  });

}
