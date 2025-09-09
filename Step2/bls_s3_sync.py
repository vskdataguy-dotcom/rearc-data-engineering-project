import requests
import boto3
from botocore.exceptions import NoCredentialsError
from bs4 import BeautifulSoup
import os

# Config
bucket_name = "rearc-quest-venkata"
base_url = "https://download.bls.gov/pub/time.series/pr/"
headers = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
}

# S3 client
s3 = boto3.client('s3')

def list_s3_files():
    response = s3.list_objects_v2(Bucket=bucket_name)
    if 'Contents' in response:
        return [obj['Key'] for obj in response['Contents']]
    return []

def get_bls_file_list():
    response = requests.get(base_url, headers=headers)
    soup = BeautifulSoup(response.text, 'html.parser')
    links = soup.find_all('a')
    return [link['href'] for link in links if link['href'].endswith('.txt') or 'data' in link['href']]

def sync_files():
    s3_files = list_s3_files()
    bls_files = get_bls_file_list()

    for file_name in bls_files:
        if file_name not in s3_files:
            print(f"Uploading {file_name}...")
            clean_name = file_name.replace("/pub/time.series/pr/", "").lstrip("/")
            file_url = base_url + clean_name
            r = requests.get(file_url, headers=headers)
            if r.status_code == 200:
                try:
                    s3.put_object(Bucket=bucket_name, Key=file_name, Body=r.content)
                    print(f"Uploaded: {file_name}")
                except NoCredentialsError:
                    print("AWS credentials not found.")
            else:
                print(f"Failed to fetch {file_name} (Status: {r.status_code})")
        else:
            print(f"Skipped (already exists): {file_name}")

if __name__ == "__main__":
    sync_files()
