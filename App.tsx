import React, {useEffect, useState} from 'react';
import {
  Button,
  KeyboardAvoidingView,
  Modal,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import firestore from '@react-native-firebase/firestore';
import DatePicker from 'react-native-date-picker';
import moment from 'moment';
import {Picker} from '@react-native-picker/picker';

function App(): React.JSX.Element {
  const [text, setText] = useState('');
  const [data, setData] = useState<any[]>([]);
  const [modalType, setModalType] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [modalLivin, setModalLivin] = useState(false);
  const [modalVisibleDetail, setModalVisibleDetail] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [open, setOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());

  const [detailData, setDetailData] = useState({
    bcaid: null,
    rek: null,
    user: null,
    limit: null,
  });

  const modalContentMap = {
    user: {
      title: 'Masukkan Nama User',
      placeholder: 'Nama User',
      keyboard: 'default',
    },
    rek: {
      title: 'Masukkan No Rekening',
      placeholder: 'No Rekening',
      keyboard: 'numeric',
    },
    bcaid: {
      title: 'Masukkan BCA ID',
      placeholder: 'No BCA ID',
      keyboard: 'default',
    },
    limit: {
      title: 'Masukkan Limit Date',
      placeholder: 'Limit Date',
      keyboard: 'default',
    },
  };

  useEffect(() => {
    const subscriber = firestore()
      .collection('items')
      .onSnapshot(querySnapshot => {
        const itemsData: any = [];
        let detailDataObj = {bcaid: null, rek: null, user: null, limit: null};

        querySnapshot.forEach(doc => {
          const docData = doc.data();
          if (doc.id === 'singleItem') {
            itemsData.push({id: doc.id, ...docData});
          }
          if (
            doc.id === 'bcaid' ||
            doc.id === 'rek' ||
            doc.id === 'user' ||
            doc.id === 'limit'
          ) {
            detailDataObj[doc.id] = docData.name || null;
          }
        });
        setData(itemsData);
        setDetailData(detailDataObj);
      });

    return () => subscriber();
  }, []);

  const addItem = () => {
    if (text) {
      firestore()
        .collection('items')
        .doc('singleItem')
        .set({name: text})
        .then(() => setText(''))
        .catch(error => console.error('Error updating document:', error));
    }
  };

  const deleteItem = (id: string) => {
    firestore()
      .collection('items')
      .doc(id)
      .delete()
      .catch(error => console.error('Error deleting document:', error));
  };

  const formatWithRp = (value: string) => {
    return `${value.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
  };

  const handleKeyPress = (key: string) => {
    if (key === 'AC') {
      setText('');
    } else if (key === '-') {
      setModalVisible(true);
    } else if (key === '+') {
      setModalLivin(true);
    } else if (
      key === '+/-' ||
      key === '÷' ||
      key === 'X' ||
      key === '-' ||
      key === ',' ||
      key === '%'
    ) {
      console.log('');
    } else if (key === '⌫') {
      setText(prev => prev.slice(0, -1));
    } else if (key === '=') {
      addItem();
    } else {
      setText(prev => prev + key);
    }
  };

  const handleModalSubmit = () => {
    if (modalType === 'limit') {
      if (selectedDate) {
        firestore()
          .collection('items')
          .doc('limit')
          .set({name: selectedDate.toISOString()})
          // .then(() => )
          .catch(error => console.error('Error updating document:', error));
      }
    } else if (modalType === 'bcaid') {
      if (inputValue) {
        firestore()
          .collection('items')
          .doc('bcaid')
          .set({name: inputValue})
          .then(() => setInputValue(''))
          .catch(error => console.error('Error updating document:', error));
      }
    } else if (modalType === 'rek') {
      if (inputValue) {
        firestore()
          .collection('items')
          .doc('rek')
          .set({name: inputValue})
          .then(() => setInputValue(''))
          .catch(error => console.error('Error updating document:', error));
      }
    } else if (modalType === 'user') {
      if (inputValue) {
        firestore()
          .collection('items')
          .doc('user')
          .set({name: inputValue})
          .then(() => setInputValue(''))
          .catch(error => console.error('Error updating document:', error));
      }
    }
    setModalVisibleDetail(false);
  };

  type MandiriItem = {
    id: string;
    noRekening: string;
    saldo: number;
    saldoTertahan: number;
    limit: string;
  };
  const [dataList, setDataList] = useState<MandiriItem[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [saldo, setSaldo] = useState(0);
  const [saldoTertahan, setSaldoTertahan] = useState(0);
  const [limit, setLimit] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Fetch data dari Firestore
  useEffect(() => {
    const fetchData = async () => {
      const snapshot = await firestore().collection('mandiri').get();
      const list = snapshot.docs.map(doc => {
        const dataRespon = doc.data();
        return {
          id: doc.id,
          noRekening: dataRespon.noRekening || '',
          saldo: typeof dataRespon.saldo === 'number' ? dataRespon.saldo : 0,
          saldoTertahan:
            typeof dataRespon.saldoTertahan === 'number'
              ? dataRespon.saldoTertahan
              : 0,
          limit: dataRespon.limit || '',
        };
      });

      console.log('Fetched data:', list);
      setDataList(list);
    };
    if (modalLivin) fetchData();
  }, [modalLivin]);

  const handleSubmit = async () => {
    if (!selectedId) return;
    console.log('Selected ID:', selectedId, saldo, saldoTertahan, moment(limit).format('YYYY-MM-DD'));
    await firestore()
      .collection('mandiri')
      .doc(selectedId)
      .update({
        saldo: parseFloat(saldo.toString()),
        saldoTertahan: parseFloat(saldoTertahan.toString()),
        limit: moment(limit).format('YYYY-MM-DD'),
      });
    alert('Data updated successfully');
    setModalLivin(false);
    setSelectedId('');
    setSaldo(0);
    setSaldoTertahan(0);
    setLimit(null);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.displayContainer}>
        <Text style={styles.display}>{text ? formatWithRp(text) : '0'}</Text>
      </View>

      <View style={styles.keyboard}>
        {[
          ['AC', '⌫', '+/-', '÷'],
          ['7', '8', '9', 'X'],
          ['4', '5', '6', '-'],
          ['1', '2', '3', '+'],
          ['%', '0', ',', '='],
        ].map((row, rowIndex) => (
          <View key={rowIndex} style={styles.row}>
            {row.map((key, index) => (
              <TouchableOpacity
                key={index}
                style={styles.key}
                onPress={() => handleKeyPress(key)}>
                <Text style={styles.keyText}>{key}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </View>
      <View style={{paddingHorizontal: 20}}>
        {data.map(item => (
          <View key={item.id} style={styles.item}>
            <Text style={styles.itemText}>
              {item.name ? formatWithRp(item.name) : 'Rp 0'}
            </Text>
            <TouchableOpacity onPress={() => deleteItem(item.id)}>
              <Text style={styles.deleteText}>Delete</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      <Modal
        visible={modalVisible}
        transparent
        onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView style={styles.modalWrapper}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Pilih Opsi</Text>
            {Object.keys(modalContentMap).map((option, index) => (
              <TouchableOpacity
                key={index}
                style={styles.modalButton}
                onPress={() => {
                  setModalType(option);
                  setModalVisibleDetail(true); // Buka modal detail tanpa menutup modal pertama
                }}>
                <Text style={styles.modalButtonText}>
                  {option.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
            <View style={styles.detail}>
              <View style={styles.detailContent}>
                <Text style={styles.w100}>User</Text>
                <Text style={styles.w10}>:</Text>
                <Text>{detailData.user}</Text>
              </View>
              <View style={styles.detailContent}>
                <Text style={styles.w100}>Rek</Text>
                <Text style={styles.w10}>:</Text>
                <Text>{detailData.rek}</Text>
              </View>
              <View style={styles.detailContent}>
                <Text style={styles.w100}>BCA ID</Text>
                <Text style={styles.w10}>:</Text>
                <Text>{detailData.bcaid}</Text>
              </View>
              <View style={styles.detailContent}>
                <Text style={styles.w100}>Limit</Text>
                <Text style={styles.w10}>:</Text>
                <Text>{moment(detailData.limit).format('YYYY-MM-DD')}</Text>
              </View>
            </View>
            <View style={{justifyContent: 'center', alignItems: 'center'}}>
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  {justifyContent: 'center', alignItems: 'center'},
                ]}
                onPress={() => setModalVisible(false)}>
                <Text style={styles.actionButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal
        visible={modalVisibleDetail}
        transparent
        onRequestClose={() => setModalVisibleDetail(false)}>
        <View style={styles.modalWrapper}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>
              {modalContentMap?.[modalType as keyof typeof modalContentMap]
                ?.title || 'Detail'}
            </Text>
            <View>
              {modalType === 'limit' ? (
                <>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    style={styles.modalInput}
                    onPress={() => setOpen(true)}>
                    <TextInput
                      value={moment(selectedDate).format('DD/MM/YYYY')}
                      placeholder="Select Date"
                      editable={false}
                    />
                  </TouchableOpacity>
                  <DatePicker
                    modal
                    open={open}
                    date={selectedDate} // Ensure this is a Date object
                    mode="date"
                    onConfirm={selectedDategetDate => {
                      setOpen(false);
                      setSelectedDate(selectedDategetDate); // Make sure selectedDate is a Date object
                    }}
                    onCancel={() => setOpen(false)}
                  />
                </>
              ) : (
                <TextInput
                  style={styles.modalInput}
                  placeholder={
                    modalContentMap[modalType as keyof typeof modalContentMap]
                      ?.placeholder || ''
                  }
                  value={inputValue}
                  onChangeText={text => setInputValue(text)}
                  keyboardType={modalType === 'rek' ? 'number-pad' : 'default'}
                />
              )}
              <View style={{display: 'flex', flexDirection: 'row'}}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => setModalVisibleDetail(false)}>
                  <Text style={styles.actionButtonText}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={handleModalSubmit}>
                  <Text style={styles.actionButtonText}>OK</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
      <Modal
        visible={modalLivin}
        transparent
        onRequestClose={() => setModalLivin(false)}>
        <View style={styles.modalWrapper}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>REMOTE LIVIN</Text>

            <Text style={styles.label}>Pilih No Rekening:</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={selectedId}
                // onValueChange={itemValue => setSelectedId(itemValue)}
                onValueChange={itemValue => {
                  setSelectedId(itemValue);
                  const selectedItem = dataList.find(
                    item => item.id === itemValue,
                  );

                  if (selectedItem) {
                    setSaldo(selectedItem.saldo || 0);
                    setSaldoTertahan(selectedItem.saldoTertahan || 0);
                    setLimit(
                      selectedItem.limit ? new Date(selectedItem.limit) : null,
                    );
                  } else {
                    setSaldo(0);
                    setSaldoTertahan(0);
                    setLimit(null);
                  }
                }}>
                <Picker.Item label="-- Pilih Rekening --" value="" />
                {dataList.map(item => (
                  <Picker.Item
                    key={item.id}
                    label={item.noRekening}
                    value={item.id}
                  />
                ))}
              </Picker>
            </View>

            {selectedId !== '' && (
              <>
                <Text style={styles.label}>Saldo:</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={saldo.toString()}
                  onChangeText={text => setSaldo(Number(text))}
                />

                <Text style={styles.label}>Saldo Tertahan:</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={saldoTertahan.toString()}
                  onChangeText={text => setSaldoTertahan(Number(text))}
                />

                <Text style={styles.label}>Limit (Tanggal):</Text>
                {/* <TouchableOpacity onPress={() => setShowDatePicker(true)}>
                  <Text style={styles.input}>
                    {moment(limit).format('YYYY-MM-DD')}
                  </Text>
                </TouchableOpacity> */}

                {/* {showDatePicker && (
                  <DateTimePicker
                    value={limit}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={(event, selectedDate) => {
                      setShowDatePicker(false);
                      if (selectedDate) {
                        setLimit(selectedDate);
                      }
                    }}
                  />
                )} */}
                <TouchableOpacity
                  activeOpacity={0.7}
                  style={styles.modalInput}
                  onPress={() => setOpen(true)}>
                  <TextInput
                    value={moment(selectedDate).format('DD/MM/YYYY')}
                    placeholder="Select Date"
                    editable={false}
                  />
                </TouchableOpacity>
                <DatePicker
                  modal
                  open={open}
                  date={selectedDate} 
                  mode="date"
                  onConfirm={selectedDategetDate => {
                    setOpen(false);
                    setLimit(selectedDategetDate); // Make sure selectedDate is a Date object
                  }}
                  onCancel={() => setOpen(false)}
                />

                <View style={{marginTop: 16}}>
                  <Button title="Submit" onPress={handleSubmit} />
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f7f7f7'},
  displayContainer: {
    flex: 1,
    backgroundColor: '#e7eaf1',
    padding: 20,
    justifyContent: 'center',
    alignItems: 'flex-end',
    borderBottomWidth: 1,
    borderColor: '#ccc',
  },
  display: {fontSize: 36, fontWeight: 'bold', color: '#333'},
  keyboard: {
    padding: 10,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderColor: '#ddd',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  detailContent: {display: 'flex', flexDirection: 'row'},
  detail: {paddingBottom: 20},
  key: {
    flex: 1,
    marginHorizontal: 5,
    paddingVertical: 15,
    borderRadius: 5,
    backgroundColor: '#e7eaf1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  w100: {width: 100},
  w10: {width: 10},
  keyText: {fontSize: 18, fontWeight: 'bold', color: '#333'},
  changeKey: {backgroundColor: '#4CAF50', color: '#fff'},
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  itemText: {fontSize: 16, color: '#333'},
  deleteText: {color: 'red', fontWeight: 'bold'},
  modalWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalInput: {
    width: '100%',
    borderWidth: 1,
    borderColor: 'gray',
    borderRadius: 8,
    padding: 8,
    marginBottom: 20,
  },
  modalContainer: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalButton: {
    backgroundColor: '#1696E6',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  modalButtonText: {color: '#fff', fontSize: 16, fontWeight: 'bold'},
  modalCloseButton: {
    marginTop: 10,
    backgroundColor: '#d9534f',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalCloseButtonText: {color: '#fff', fontSize: 16, fontWeight: 'bold'},
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 20,
  },
  actionButton: {
    padding: 10,
    marginHorizontal: 5,
    backgroundColor: '#1696E6',
    borderRadius: 5,
    width: '45%',
    alignItems: 'center',
  },
  actionButtonText: {color: '#fff', fontWeight: 'bold'},

  label: {
    marginTop: 12,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 8,
    marginTop: 4,
    borderRadius: 5,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    marginTop: 4,
  },
});

export default App;
