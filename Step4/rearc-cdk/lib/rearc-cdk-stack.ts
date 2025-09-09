import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as s3n from 'aws-cdk-lib/aws-s3-notifications';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as lambdaEventSources from 'aws-cdk-lib/aws-lambda-event-sources';
import * as path from 'path';

export class RearcCdkStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // S3 Bucket
    const bucket = s3.Bucket.fromBucketName(this, 'RearcDataBucket', 'rearc-quest-venkata');

    // Part 1 & 2 Lambda
    const part1and2Lambda = new lambda.Function(this, 'Part1and2Lambda', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'part1and2.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../lambda')),
    });

    // Schedule daily (optional - add permissions and rule)
    new cdk.aws_events.Rule(this, 'DailyTrigger', {
      schedule: cdk.aws_events.Schedule.rate(cdk.Duration.days(1)),
      targets: [new cdk.aws_events_targets.LambdaFunction(part1and2Lambda)],
    });

    // SQS Queue
    const queue = new sqs.Queue(this, 'RearcQueue');

    // Part 3 Lambda (triggered by queue)
    const part3Lambda = new lambda.Function(this, 'Part3Lambda', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'part3.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../lambda')),
    });

    // Event source (trigger part3 when messages land in queue)
    part3Lambda.addEventSource(new lambdaEventSources.SqsEventSource(queue));

    // S3 Event -> SQS (whenever new JSON is uploaded to a path)
    bucket.addEventNotification(
      s3.EventType.OBJECT_CREATED_PUT,
      new s3n.SqsDestination(queue),
      { prefix: 'merged_output/' } // Folder where part1and2.js writes output
    );
  }
}
