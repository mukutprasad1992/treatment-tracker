function queryCondition(searchFilter) {
    let _conditions = '';
    if (!searchFilter || searchFilter.value === null) {
        return '';
    }
    const { field, operator, value } = searchFilter;
    const trimmedField = field ? field.trim() : '';
    const trimmedValue = value ? value.trim() : '';
    const trimmedOperator = operator ? operator.trim() : '';
    if ((!trimmedField || !trimmedValue || !trimmedOperator) && (trimmedOperator !== "isE" && trimmedOperator !== "isN")) {
      return "";
    }
    switch (operator) {
        case 'con':
            _conditions += `AND REPLACE(${field}, ' ', '') LIKE '%${value}%'`;
            break;
        case 'equ':
            _conditions += `AND REPLACE(${field}, ' ', '') = '${value}'`;
            break;
        case 'sta':
            _conditions += `AND REPLACE(${field}, ' ', '') LIKE '${value}%'`;
            break;
        case 'end':
            _conditions += `AND REPLACE(${field}, ' ', '') LIKE '%${value}'`;
            break;
        case 'isE':
            _conditions += `AND (${field} IS NULL OR ${field} = '')`;
            break;
        case 'isN':
            _conditions += `AND (${field} IS NOT NULL AND ${field} != '')`;
            break;
        case 'isA':
            {
                const arr = value.split(',').map(val => val.trim());
                const values = arr.map(val => `'${val}'`).join(', ');
                _conditions += `AND REPLACE(${field}, ' ', '') IN (${values})`;
                break;
            }
    }
    return _conditions;
}

module.exports = queryCondition;