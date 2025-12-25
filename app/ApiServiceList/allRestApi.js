
const main_api_url = 'https://rest-api-node-js-eight.vercel.app/api/users';

export async function fetchAllRecord() {
  try {
        const response = await fetch(`${main_api_url}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching technology news:", error);
    return [];
  }
}

export async function saveAllRecord(payload) {
  try {
        const response = await fetch(`${main_api_url}/createMultiple`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });
        const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching technology news:", error);
    return [];
  }
}

export async function updateAllRecord(payload) {
  try {
        const response = await fetch(`${main_api_url}/updateMultiple`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });
        const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching technology news:", error);
    return [];
  }
}

export async function deleteAllRecord(payload) {
  try {
        const response = await fetch(`${main_api_url}/deleteMultiple`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });
        const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching technology news:", error);
    return [];
  }
}