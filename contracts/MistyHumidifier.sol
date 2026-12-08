// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract MistyHumidifier {
    // Struktur data yang akan disimpan permanen di Blockchain
    struct HumidityRecord {
        string deviceId;
        uint256 humidity;
        string humidifierStatus;
        uint256 timestamp;
        string dataHash;
    }

    HumidityRecord[] private records;

    // Event sebagai log transaksi setiap kali data baru masuk
    event DataStored(
        uint256 indexed index,
        string deviceId,
        uint256 humidity,
        string humidifierStatus,
        uint256 timestamp,
        string dataHash
    );

    // Fungsi wajib untuk menyimpan data sensor & SHA256 hash
    function storeData(
        string memory _deviceId,
        uint256 _humidity,
        string memory _humidifierStatus,
        uint256 _timestamp,
        string memory _dataHash
    ) public {
        records.push(
            HumidityRecord({
                deviceId: _deviceId,
                humidity: _humidity,
                humidifierStatus: _humidifierStatus,
                timestamp: _timestamp,
                dataHash: _dataHash
            })
        );

        emit DataStored(
            records.length - 1,
            _deviceId,
            _humidity,
            _humidifierStatus,
            _timestamp,
            _dataHash
        );
    }

    // Mengambil seluruh riwayat data untuk ditampilkan di Web Dashboard
    function getAllRecords() public view returns (HumidityRecord[] memory) {
        return records;
    }

    // Mengambil jumlah total data yang tercatat
    function getTotalRecords() public view returns (uint256) {
        return records.length;
    }
}