import requests
import json

api_url = "https://honolulu-api.datausa.io/tesseract/data.jsonrecords?cube=acs_yg_total_population_1&drilldowns=Year%2CNation&locale=en&measures=Population"
response = requests.get(api_url)

if response.status_code == 200:
    data = response.json()
    with open("population_data.json", "w") as f:
        json.dump(data, f, indent=4)
    print("Saved population_data.json successfully.")
else:
    print("Error fetching API:", response.status_code)
