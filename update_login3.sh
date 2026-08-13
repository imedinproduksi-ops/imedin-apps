#!/bin/bash
sed -i -e "s/useState('fandi@imedin.co.id')/useState('')/" src/components/LoginModal.tsx
sed -i -e "s/useState('••••••••')/useState('')/" src/components/LoginModal.tsx
