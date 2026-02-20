// const fetch = require('node-fetch'); // Native fetch available in Node 18+

// Mock frontend logic
async function checkFrontendLogic() {
    try {
        const response = await fetch('http://localhost:3000/api/items');
        if (!response.ok) {
            throw new Error(`API Error: ${response.statusText}`);
        }
        const items = await response.json();
        console.log(`Fetched ${items.length} items from API.`);

        // 1. Filtered Items Logic
        // const matchesSearch = searchTerm === '' ... (assume empty)
        // const matchesTab = activeTab === 'all' ... (assume all)
        // item.status === 'open' || item.status === 'active'

        const filteredItems = items.filter(item => {
            const matchesSearch = true;
            const matchesTab = true;
            const statusMatch = (item.status === 'open' || item.status === 'active');
            if (!statusMatch) {
                // console.log(`Item ${item.id} excluded due to status: ${item.status}`);
            }
            return matchesSearch && matchesTab && statusMatch;
        });
        console.log(`Filtered items count (logic from Index.tsx): ${filteredItems.length}`);

        // 2. Recent Items Logic
        // filter status 'open' or 'active'
        // sort by dateReported
        // slice 0, 6

        const recentItems = items
            .filter(item => item.status === 'open' || item.status === 'active')
            .sort((a, b) => {
                const dateA = new Date(a.dateReported).getTime();
                const dateB = new Date(b.dateReported).getTime();
                if (isNaN(dateA)) console.log(`Invalid date for item ${a.id}: ${a.dateReported}`);
                if (isNaN(dateB)) console.log(`Invalid date for item ${b.id}: ${b.dateReported}`);
                return dateB - dateA;
            })
            .slice(0, 6);

        console.log(`Recent items count: ${recentItems.length}`);

        if (recentItems.length > 0) {
            console.log("Recent Items Data:");
            recentItems.forEach(item => {
                console.log(`- ${item.title} (${item.type}) - ${item.dateReported}`);
            });
        } else {
            console.log("Recent Items list is EMPTY.");
        }

    } catch (error) {
        console.error("Error running check:", error);
    }
}

checkFrontendLogic();
