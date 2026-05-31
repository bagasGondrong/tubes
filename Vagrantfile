# RetailSync - Sistem Manajemen Penjualan dan Stok
# VM1: Frontend | VM2: Backend | VM3: Database
# Akses: http://192.168.56.12

Vagrant.configure("2") do |config|
  config.vm.box = "bento/ubuntu-22.04"

  [
    ["database", "192.168.56.11", "VM-Database-RetailSync"],
    ["backend",  "192.168.56.10", "VM-Backend-RetailSync"],
    ["frontend", "192.168.56.12", "VM-Frontend-RetailSync"]
  ].each do |name, ip, vname|
    config.vm.define name do |machine|
      machine.vm.hostname = name
      machine.vm.network "private_network", ip: ip
      machine.vm.provider "virtualbox" do |vb|
        vb.name = vname
        vb.memory = "1024"
        vb.cpus = 1
      end

      machine.vm.provision "shell", inline: <<-SHELL
        set -e
        echo "=== RetailSync provisioning: #{name} ==="
        export DEBIAN_FRONTEND=noninteractive
        sudo apt-get update -y
        sudo apt-get install -y ansible
        sudo ansible-playbook /vagrant/playbook.yml -c local -e "target_node=#{name}"
      SHELL
    end
  end
end
