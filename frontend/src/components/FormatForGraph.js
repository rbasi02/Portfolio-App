
export const aggregateAndSortData = (data) => {
    const monthlyAverages = [];
    const aggregatedData = {};
    for (const [date, price] of Object.entries(data)) {
        const month = date.substring(0, 7); // Extract year-month
        if (!aggregatedData[month]) {
            aggregatedData[month] = { sum: 0, count: 0 };
        }
        aggregatedData[month].sum += price;
        aggregatedData[month].count++;
    }
    for (const [month, { sum, count }] of Object.entries(aggregatedData)) {
        monthlyAverages.push({ date: month, averagePrice: (sum / count).toFixed(2) });
    }
    // Sort data by date
    monthlyAverages.sort((a, b) => (a.date > b.date ? 1 : -1));
    return monthlyAverages.map(({ date, averagePrice }) => [date, parseFloat(averagePrice)]);
};

