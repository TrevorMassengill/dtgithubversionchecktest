export default async function (payload: unknown = undefined) {
  // The base URL is baked in here securely on the server side
  const BASE_URL = "https://raw.githubusercontent.com/";

  // Ensure the payload is a string
  if (typeof payload !== 'string' || !payload) {
    throw new Error("Invalid payload: Expected a string containing the repository path.");
  }

  const fullUrl = `${BASE_URL}${payload}`;

  try {
    // AppEngine functions can use the standard fetch API
    const response = await fetch(fullUrl, {
      headers: {
        'Cache-Control': 'no-cache' // Prevent the serverless edge from caching an old version
      }
    });

    if (!response.ok) {
      throw new Error(`GitHub fetch failed with status: ${response.status}`);
    }

    const data = await response.json();

    // Extract and return just the version string
    if (data?.app?.version) {
      return data.app.version;
    } else {
      throw new Error("Version property not found in remote JSON");
    }
  } catch (error) {
    console.error("Function error:", error);
    throw error;
  }
}