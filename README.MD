✅ Project Summary
This project automates the ingestion, transformation, and analysis of BLS data using AWS infrastructure.

✅ What's Included

Part1and2.ipynb: BLS data processing and merging with population

final_merged_output.csv: Output CSV with calculated per capita values

CDK app with:

Lambda: Fetch + Process BLS + JSON data (Part 1 & 2)

S3 Notification + SQS Queue: Triggers when a new file is uploaded

Lambda 2: Handles SQS event and processes Part 3 (reporting + logging)

✅ How to Test Step 4

Upload any population_data.json to your S3 bucket: rearc-quest-venkata

That will trigger:

A message into SQS

Which then triggers the second Lambda

Check logs in CloudWatch for outputs of Part 3 queries (e.g., top years, value comparisons)