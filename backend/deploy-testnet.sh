#!/bin/bash

# Deploy BitVibe contracts to Stacks testnet
# This script automatically confirms deployment prompts

echo "Deploying BitVibe contracts to testnet..."
echo ""

# Use expect to handle interactive prompts
expect <<EOF
set timeout 300
spawn clarinet deployments apply --testnet

# Wait for "Overwrite?" prompt
expect {
    "Overwrite? *" {
        send "Y\r"
        exp_continue
    }
    "Continue *" {
        send "Y\r"
    }
    timeout {
        puts "Timeout waiting for prompts"
        exit 1
    }
}

# Wait for deployment to complete
expect {
    eof {
        puts "Deployment completed"
    }
    timeout {
        puts "Deployment timed out"
        exit 1
    }
}
EOF

echo ""
echo "Deployment finished. Check the output above for transaction IDs."
