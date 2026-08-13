#!/bin/bash
sed -i -e '/const quickAccounts:/,/\}\];/d' src/components/LoginModal.tsx
