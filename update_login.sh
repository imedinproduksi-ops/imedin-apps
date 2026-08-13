#!/bin/bash
sed -i -e '/const \[selectedRole, setSelectedRole\] = useState<UserRole>('\''Admin'\'');/d' src/components/LoginModal.tsx
sed -i -e '/{[/]\* Quick Account Selector \*[/]}/,$d' src/components/LoginModal.tsx
cat << 'INNER_EOF' >> src/components/LoginModal.tsx
        </div>
      </div>
    </div>
  );
};
INNER_EOF
