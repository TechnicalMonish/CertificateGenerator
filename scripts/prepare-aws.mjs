import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const requestedEnvironment = process.argv.find((argument) => argument.startsWith('--env='))?.split('=')[1] || 'preview'
if (!['preview', 'production'].includes(requestedEnvironment)) {
  throw new Error('Use --env=preview or --env=production.')
}

function aws(args) {
  return execFileSync('aws', [...args, '--no-cli-pager'], { encoding: 'utf8' }).trim()
}

const account = JSON.parse(aws(['sts', 'get-caller-identity'])).Account
const region = aws(['configure', 'get', 'region']) || 'us-east-1'
const appName = 'certforge'
const environment = requestedEnvironment
const roleName = `CertForgeAmplify-${environment}`
const outDir = resolve('.certforge', 'iam')
mkdirSync(outDir, { recursive: true })

const trust = {
  Version: '2012-10-17',
  Statement: [{
    Effect: 'Allow',
    Principal: { Service: 'amplifygen3.amazonaws.com' },
    Action: 'sts:AssumeRole',
    Condition: {
      StringEquals: {
        'aws:SourceAccount': account,
        'aws:SourceArn': `arn:aws:amplifygen3:${region}:${account}:app/${appName}/environment/${environment}`,
      },
    },
  }],
}

const permissions = {
  Version: '2012-10-17',
  Statement: [
    {
      Sid: 'PushRuntimeAndBuildLogs',
      Effect: 'Allow',
      Action: ['logs:CreateLogStream', 'logs:PutLogEvents'],
      Resource: [
        `arn:aws:logs:${region}:${account}:log-group:/aws/amplifygen3/${appName}/build:log-stream:*`,
        `arn:aws:logs:${region}:${account}:log-group:/aws/amplifygen3/${appName}/${environment}/runtime-logs.local:log-stream:*`,
      ],
    },
    {
      Sid: 'CreateRuntimeAndBuildLogGroups',
      Effect: 'Allow',
      Action: 'logs:CreateLogGroup',
      Resource: [
        `arn:aws:logs:${region}:${account}:log-group:/aws/amplifygen3/${appName}/build:*`,
        `arn:aws:logs:${region}:${account}:log-group:/aws/amplifygen3/${appName}/${environment}/runtime-logs.local:*`,
      ],
    },
    {
      Sid: 'CacheInvalidation',
      Effect: 'Allow',
      Action: ['amplifygen3:StartCacheRevalidation', 'amplifygen3:ResetCache'],
      Resource: `arn:aws:amplifygen3:${region}:${account}:app/${appName}/environment/${environment}/deployment/*`,
    },
    {
      Sid: 'SendCertificateEmail',
      Effect: 'Allow',
      Action: ['ses:SendEmail', 'ses:SendRawEmail', 'ses:SendTemplatedEmail'],
      Resource: [
        `arn:aws:ses:${region}:${account}:configuration-set/*`,
        `arn:aws:ses:${region}:${account}:identity/*`,
        `arn:aws:ses:${region}:${account}:template/*`,
      ],
    },
  ],
}

const trustPath = resolve(outDir, `${environment}-trust.json`)
const permissionsPath = resolve(outDir, `${environment}-permissions.json`)
writeFileSync(trustPath, `${JSON.stringify(trust, null, 2)}\n`, { mode: 0o600 })
writeFileSync(permissionsPath, `${JSON.stringify(permissions, null, 2)}\n`, { mode: 0o600 })

aws(['accessanalyzer', 'validate-policy', '--policy-document', `file://${permissionsPath}`, '--policy-type', 'IDENTITY_POLICY'])
aws(['accessanalyzer', 'validate-policy', '--policy-document', `file://${trustPath}`, '--policy-type', 'RESOURCE_POLICY', '--validate-policy-resource-type', 'AWS::IAM::AssumeRolePolicyDocument'])

console.log(`Validated IAM files written for ${account} in ${region}:`)
console.log(`  ${trustPath}`)
console.log(`  ${permissionsPath}`)
console.log('\nReview them, then create the role only when you are ready:')
console.log(`aws iam create-role --role-name ${roleName} --assume-role-policy-document 'file://${trustPath}'`)
console.log(`aws iam put-role-policy --role-name ${roleName} --policy-name CertForgeRuntime --policy-document 'file://${permissionsPath}'`)
console.log(`aws amplifygen3 env edit --env ${environment} --role-permissions-mode full --role-arn arn:aws:iam::${account}:role/${roleName}`)
